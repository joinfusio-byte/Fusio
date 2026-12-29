"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../lib/auth";

/** Shown only once Google is set up in Supabase and GOOGLE_SIGNIN=1 in the web project (docs/13). */
export function GoogleSignIn({ to }: { to: "/home" | "/onboarding" }) {
  const [failed, setFailed] = useState("");
  if (!supabase || process.env.NEXT_PUBLIC_GOOGLE_SIGNIN !== "1") return null;
  const start = async () => {
    setFailed("");
    // Only back to a campaign page, as with password sign-in.
    const next = new URLSearchParams(location.search).get("next") ?? "";
    const { error } = await supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}${/^\/campaigns\/[a-z0-9-]+$/i.test(next) ? next : to}` } });
    if (error) setFailed("Cannot use Google right now. Try again.");
  };
  return (<>
    <button type="button" className="btn btn-outline" onClick={() => void start()}>Continue with Google</button>
    <p className="muted small">By continuing with Google you confirm that you are 18 or over and accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
  </>);
}
