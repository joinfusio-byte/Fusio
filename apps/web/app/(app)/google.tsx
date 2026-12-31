"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authFor, supabase } from "../../lib/auth";
import { afterSignIn } from "../../lib/role";

type GoogleId = { initialize(options: object): void; renderButton(box: HTMLElement, options: object): void };
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
export const googleOn = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === "1" && !!clientId;
// While Google is on, it is the only way to sign up or in. EMAIL_SIGNUP=1 brings the email forms back (docs/13).
export const emailOpen = !googleOn || process.env.NEXT_PUBLIC_EMAIL_SIGNUP === "1";

let script: Promise<void> | undefined;
const loadGoogle = () => (script ??= new Promise<void>((done, fail) => {
  const tag = document.createElement("script");
  tag.src = "https://accounts.google.com/gsi/client";
  tag.onload = () => done();
  tag.onerror = () => { script = undefined; tag.remove(); fail(new Error("Google did not load")); };
  document.head.append(tag);
}));

/**
 * Google's own button. It hands this page a signed token, which goes to Supabase, so people never leave our address.
 * Shown only when GOOGLE_SIGNIN=1 and GOOGLE_CLIENT_ID are set in the web project (docs/13).
 */
export function GoogleSignIn({ consent = true }: { consent?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!supabase || !googleOn) return;
    let gone = false;
    // The stand-in stays until Google's frame has drawn.
    const watch = new MutationObserver(() => box.current?.querySelector("iframe")?.addEventListener("load", () => setReady(true), { once: true }));
    watch.observe(box.current!, { childList: true, subtree: true });
    let late: number | undefined;
    const show = async () => {
      // Google gets the hash and Supabase the value, so a copied token cannot be used again.
      const nonce = crypto.randomUUID();
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce));
      const hashed = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
      await loadGoogle();
      if (gone || !box.current) return;
      window.google!.accounts.id.initialize({
        client_id: clientId,
        nonce: hashed,
        callback: async ({ credential }: { credential: string }) => {
          setFailed("");
          const { error } = await authFor()!.auth.signInWithIdToken({ provider: "google", token: credential, nonce });
          if (error) return setFailed("Cannot sign in with Google right now. Reload and try again.");
          location.assign(afterSignIn());
        },
      });
      window.google!.accounts.id.renderButton(box.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", logo_alignment: "left", width: Math.min(box.current.clientWidth, 400) });
      // If no frame reports in, show whatever Google drew.
      late = window.setTimeout(() => setReady(true), 4000);
    };
    show().catch(() => setFailed("Cannot use Google right now. Reload and try again."));
    return () => { gone = true; clearTimeout(late); watch.disconnect(); };
  }, []);
  if (!supabase || !googleOn) return null;
  return (<>
    <div ref={box} style={{ minHeight: 44, opacity: ready ? 1 : 0 }} />
    {!ready && !failed && <span className="fa-google-wait" aria-hidden>Continue with Google</span>}
    {consent && <p className="muted small">By continuing with Google you confirm that you are 18 or over and accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>}
    {failed && <p role="alert" className="msg err">{failed}</p>}
  </>);
}
