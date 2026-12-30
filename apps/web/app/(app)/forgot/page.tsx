"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../lib/auth";
import { emailOpen } from "../google";
import { useRole } from "../role-switch";
import { Alert, AuthShell, Field, Sent, emailError } from "../auth-shell";

export default function Forgot() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [invalid, setInvalid] = useState("");
  const [role] = useRole();
  const back = role ? `/login?as=${role}` : "/login";
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (busy) return;
    const bad = emailError(String(fields.get("email")));
    setInvalid(bad);
    if (bad) return setFailed("");
    setBusy(true);
    setFailed("");
    const { error } = await supabase!.auth.resetPasswordForEmail(String(fields.get("email")), { redirectTo: `${location.origin}/reset` });
    setBusy(false);
    if (!error) return setSent(String(fields.get("email")));
    setFailed(error.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "Cannot send the email right now. Try again.");
  }
  if (!supabase) return (<><h1>Reset password</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  if (!emailOpen) return (<AuthShell footer={<Link className="au-primary" href={back}>Go to sign in</Link>}><h1>Sign in with Google</h1><p className="au-sub">Fusio uses Google sign-in, so there is no password to reset.</p><Link className="au-primary" href={back}>Go to sign in</Link></AuthShell>);
  if (sent) return <Sent text="If this address has an account, we have sent it a link to set a new password." email={sent} back={back} />;
  const submit = <button type="submit" form="au-form" className="au-primary" disabled={busy} aria-busy={busy}>{busy ? "Sending" : "Send reset link"}</button>;
  return (<AuthShell footer={submit}>
    <h1>Reset password</h1>
    <p className="au-sub">Enter your email and we will send a link to set a new password.</p>
    <form id="au-form" noValidate onSubmit={send}>
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" error={invalid} />
      {failed && <Alert><b>{failed}</b></Alert>}
      {submit}
    </form>
    <p className="au-switch"><Link className="au-link" href={back}>Back to sign in</Link></p>
  </AuthShell>);
}
