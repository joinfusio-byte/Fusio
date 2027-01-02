"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../../lib/auth";
import { useRole } from "../../role-switch";
import { Alert, AuthShell, Field, Sent, emailError } from "../../../../features/auth/shell";

export default function Forgot() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [invalid, setInvalid] = useState("");
  const [email, setEmail] = useState("");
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
  if (!supabase) return (<><h1>Reset password</h1><p className="muted">Log-in is not set up here. Pick a test user at the top of the screen.</p></>);
  if (sent) return <Sent text="If this address has an account, we have sent it a link to set a new password." email={sent} back={back} />;
  const empty = !email.trim();
  const submit = <><p className="muted small" id="au-empty" hidden={!empty}>Enter your email to get a reset link.</p><button type="submit" form="au-form" className="btn btn-primary btn-lg btn-block" disabled={busy || empty} aria-busy={busy} aria-describedby={empty ? "au-empty" : undefined}>{busy ? "Sending" : "Send reset link"}</button></>;
  return (<AuthShell brand promises={false}>
    <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
    <h1 className="title">Forgot your <b>password?</b></h1>
    <p className="muted">Enter your email. We will send a reset link.</p>
    <form id="au-form" noValidate onSubmit={send}>
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" error={invalid} onChange={(e) => setEmail(e.target.value)} />
      {failed && <Alert><b>{failed}</b></Alert>}
      {submit}
    </form>
    <p className="fa-center">Remembered it? <Link href={back}>Log in</Link></p>
  </AuthShell>);
}
