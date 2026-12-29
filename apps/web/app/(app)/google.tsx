"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/auth";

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
export function GoogleSignIn({ to }: { to: "/home" | "/onboarding" }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState("");
  useEffect(() => {
    if (!supabase || !googleOn) return;
    let gone = false;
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
          const { error } = await supabase!.auth.signInWithIdToken({ provider: "google", token: credential, nonce });
          if (error) return setFailed("Cannot sign in with Google right now. Reload and try again.");
          // Only back to a campaign page, as with password sign-in.
          const next = new URLSearchParams(location.search).get("next") ?? "";
          location.assign(/^\/campaigns\/[a-z0-9-]+$/i.test(next) ? next : to);
        },
      });
      window.google!.accounts.id.renderButton(box.current, { theme: "outline", size: "large", text: "continue_with", width: Math.min(box.current.clientWidth, 400) });
    };
    show().catch(() => setFailed("Cannot use Google right now. Reload and try again."));
    return () => { gone = true; };
  }, [to]);
  if (!supabase || !googleOn) return null;
  return (<>
    <div ref={box} style={{ minHeight: 44 }} />
    <p className="muted small">By continuing with Google you confirm that you are 18 or over and accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
  </>);
}
