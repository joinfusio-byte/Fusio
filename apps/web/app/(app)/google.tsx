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
    let sized: ResizeObserver | undefined;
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
          if (error) return setFailed("Cannot log in with Google right now. Reload and try again.");
          location.assign(afterSignIn());
        },
      });
      // The box can still be hidden here (zero wide), which made Google draw a tiny, cut-off button.
      // So draw only once it has a width.
      sized = new ResizeObserver(() => {
        const width = box.current?.clientWidth;
        if (!width) return;
        sized!.disconnect();
        window.google!.accounts.id.renderButton(box.current!, { theme: "outline", size: "large", shape: "pill", text: "continue_with", logo_alignment: "left", width: Math.min(width, 400) });
        // If no frame reports in, show whatever Google drew.
        late = window.setTimeout(() => setReady(true), 4000);
      });
      sized.observe(box.current);
    };
    show().catch(() => setFailed("Cannot use Google right now. Reload and try again."));
    return () => { gone = true; clearTimeout(late); sized?.disconnect(); watch.disconnect(); };
  }, []);
  if (!supabase || !googleOn) return null;
  return (<>
    <div ref={box} className={ready ? "min-h-11 opacity-100" : "min-h-11 opacity-0"} aria-busy={!ready} />
    {!ready && !failed && (
      <span className="fa-google-wait" role="status" aria-label="Loading Google sign-in" aria-disabled="true">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
        Continue with Google
      </span>
    )}
    {consent && <p className="muted small">By continuing with Google you confirm that you are 18 or over and accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>}
    {failed && <p role="alert" className="alert al-err">{failed}</p>}
  </>);
}
