"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../lib/auth";
import { emailOpen } from "../google";

export default function Forgot() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailed("");
    const { error } = await supabase!.auth.resetPasswordForEmail(String(fields.get("email")), { redirectTo: `${location.origin}/reset` });
    setBusy(false);
    if (!error) return setSent(true);
    setFailed(error.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "Cannot send the email right now. Try again.");
  }
  if (!supabase) return (<><h1>Reset password</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  if (!emailOpen) return (<><h1>Sign in with Google</h1><p className="muted">Fusio uses Google sign-in, so there is no password to reset.</p><Link className="btn btn-primary" href="/login">Go to sign in</Link></>);
  if (sent) return (<><h1>Check your email</h1><p role="status">If this address has an account, we have sent it a link to set a new password.</p><Link className="btn btn-soft" href="/login">Back to sign in</Link></>);
  return (<>
    <h1>Reset password</h1>
    <form className="card col" onSubmit={send}>
      <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Sending" : "Send reset link"}</button>
    </form>
    <Link className="btn btn-soft" href="/login">Back to sign in</Link>
  </>);
}
