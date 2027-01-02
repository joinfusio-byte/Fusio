"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { authFor, supabase } from "../../../../lib/auth";
import { GoogleSignIn, emailOpen, googleOn } from "../../google";
import { useRole } from "../../role-switch";
import { Alert, AuthShell, Field, Roles, emailError } from "../../../../features/auth/shell";
import { afterSignIn } from "../../../../lib/role";

export default function Login() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useRole();
  // Read from the address on the server too, so there is no blank frame.
  const path = usePathname();
  const next = useSearchParams().get("next");
  const admin = path.startsWith("/admin") || next === "/admin";
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [typed, setTyped] = useState({ email: "", password: "" });
  const empty = !typed.email.trim() || !typed.password;
  const side = role || "creator";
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
    setFailed(error.status === 400 ? "Wrong email or password." : "Cannot log in right now. Try again.");
  }
  if (!supabase) return (<><h1>Log in</h1><p className="muted">Log-in is not set up here. Pick a test user at the top of the screen.</p></>);
  // Admin has its own wording and sign-in, in the same layout as the other logins.
  if (admin) return (<AuthShell brand promises={false}>
    <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
    <h1 className="title">Fusio <b>Admin</b></h1>
    <p className="muted">Log in with your admin account.</p>
    <div className="fa-google"><GoogleSignIn consent={false} /></div>
    {emailOpen && <>
      {googleOn && <div className="fa-divider muted small">or with email</div>}
      <form onSubmit={signIn}>
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required onChange={(e) => setTyped({ ...typed, email: e.target.value })} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password" required onChange={(e) => setTyped({ ...typed, password: e.target.value })} />
        {failed && <Alert><b>{failed}</b></Alert>}
        {empty && <p className="muted small" id="au-empty">Enter your email and password to log in.</p>}
        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy || empty} aria-busy={busy} aria-describedby={empty ? "au-empty" : undefined}>{busy ? "Logging in" : "Log in"}</button>
      </form>
    </>}
  </AuthShell>);
  const submit = <><p className="muted small" id="au-empty" hidden={!empty}>Enter your email and password to log in.</p><button type="submit" form="au-form" className="btn btn-primary btn-lg btn-block" disabled={busy || empty} aria-busy={busy} aria-describedby={empty ? "au-empty" : undefined}>{busy ? "Logging in" : "Log in"}</button></>;
  const lede = side === "creator" ? "Your next deal is waiting." : side === "brand" ? "Your next creator is nearby." : "Your campaigns are waiting.";
  return (<AuthShell brand promises={false}>
    <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
    <h1 className="title">Welcome <b>back.</b></h1>
    <p className="muted">{lede}</p>
    <div className="fa-pick-role">
      <p>I am a</p>
      <Roles role={side} onChange={(next) => { setRole(next); setFailed(""); setErrors({}); }} />
    </div>
    <p className="fa-terms muted small">You agree to our <Link href="/terms">Terms</Link> and <span className="whitespace-nowrap"><Link href="/privacy">Privacy Policy</Link>.</span></p>
    {emailOpen && <>
      {googleOn && <div className="fa-divider muted small">or with email</div>}
      <form id="au-form" noValidate onSubmit={signIn}>
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} onChange={(e) => setTyped({ ...typed, email: e.target.value })} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password" error={errors.password} onChange={(e) => setTyped({ ...typed, password: e.target.value })} />
        <Link className="fa-end" href={`/forgot${query}`}>Forgot password?</Link>
        {failed && <Alert><b>{failed}</b>{failed === "Wrong email or password." && " Check both and try again, or use Forgot password to set a new one."}</Alert>}
        {submit}
      </form>
    </>}
    <p className="fa-center">New to Fusio? <Link href={`/signup${query}`}>Create account</Link></p>
  </AuthShell>);
}
