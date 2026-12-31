"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authFor, onAdmin, supabase } from "../../../../lib/auth";
import { GoogleSignIn, emailOpen, googleOn } from "../../google";
import { useRole } from "../../role-switch";
import { Alert, AuthShell, Field, ROLE_COPY, Roles, emailError } from "../../../../features/auth/shell";
import { afterSignIn } from "../../../../lib/role";

export default function Login() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useRole();
  const [admin, setAdmin] = useState<boolean>();
  useEffect(() => setAdmin(onAdmin()), []);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const side = role || "creator";
  const copy = ROLE_COPY[side];
  const query = role ? `?as=${role}` : "";
  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (busy) return;
    if (!admin) {
      const found = { email: emailError(String(fields.get("email"))), password: fields.get("password") ? "" : "Enter your password." };
      setErrors(found);
      if (found.email || found.password) return setFailed("");
    }
    setBusy(true);
    setFailed("");
    const { error } = await authFor()!.auth.signInWithPassword({ email: String(fields.get("email")), password: String(fields.get("password")) });
    if (!error) return location.assign(afterSignIn());
    setBusy(false);
    setFailed(error.status === 400 ? "Wrong email or password." : "Cannot sign in right now. Try again.");
  }
  if (!supabase) return (<><h1>Sign in</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  // Which screen this is comes from the address, so nothing is drawn until it has been read.
  if (admin === undefined) return <div className="fa" />;
  // Admin keeps its own screen; only the colour theme applies to it.
  if (admin) return (<div className="auth">
    <h1>Fusio Admin</h1>
    <p className="muted">Sign in with your admin account.</p>
    <div className="card col">
      <div style={{ minHeight: 104 }}><GoogleSignIn /></div>
      {emailOpen && <form className="col" onSubmit={signIn}>
        <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input className="input" name="password" type="password" autoComplete="current-password" required /></label>
        {failed && <p role="alert" className="msg err">{failed}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Signing in" : "Sign in"}</button>
      </form>}
    </div>
  </div>);
  const submit = <button type="submit" form="au-form" className="fa-button" disabled={busy} aria-busy={busy}>{busy ? "Logging in" : "Log in"}</button>;
  const browse = side === "creator" && <p className="fa-center"><Link href="/home">Browse campaigns first</Link></p>;
  const lede = side === "creator" ? "Your next deal is waiting." : side === "brand" ? "Your next creator is nearby." : "Your campaigns are waiting.";
  return (<AuthShell brand promises={false}>
    <span className="fa-mobile-logo"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</span>
    <div className="fa-role-row"><span className="fa-role-pill">{copy.label}</span><span className="fa-role-change">Not a {side}? Change:</span></div>
    <Roles role={side} onChange={(next) => { setRole(next); setFailed(""); setErrors({}); }} />
    <h1 className="fa-welcome">Welcome <b>back.</b></h1>
    <p className="fa-sub">{lede}</p>
    <div className="fa-google"><GoogleSignIn consent={false} /></div>
    <p className="fa-terms">By continuing with Google, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
    {emailOpen && <>
      {googleOn && <div className="fa-divider">or with email</div>}
      <form id="au-form" noValidate onSubmit={signIn}>
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password" error={errors.password} />
        <Link className="fa-end" href={`/forgot${query}`}>Forgot password?</Link>
        {failed && <Alert><b>{failed}</b>{failed === "Wrong email or password." && " Check both and try again, or use Forgot password to set a new one."}</Alert>}
        {submit}
      </form>
      <p className="fa-center">New to Fusio? <Link href={`/signup${query}`}>Create account</Link></p>
    </>}
    {browse}
  </AuthShell>);
}
