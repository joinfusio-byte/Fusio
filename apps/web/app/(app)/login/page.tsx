"use client";
import Link from "next/link";
import { useState } from "react";
import { authFor, supabase } from "../../../lib/auth";
import { GoogleSignIn, emailOpen } from "../google";
import { RoleSwitch, useRole } from "../role-switch";
import { afterSignIn } from "../../../lib/role";

export default function Login() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useRole();
  const query = role ? `?as=${role}` : "";
  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailed("");
    const { error } = await authFor()!.auth.signInWithPassword({ email: String(fields.get("email")), password: String(fields.get("password")) });
    if (!error) return location.assign(afterSignIn());
    setBusy(false);
    setFailed(error.status === 400 ? "Wrong email or password." : "Cannot sign in right now. Try again.");
  }
  if (!supabase) return (<><h1>Sign in</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  return (<div className="auth">
    <h1>{role ? `Sign in as ${role === "agency" ? "an agency" : "a creator"}` : "Sign in"}</h1>
    <RoleSwitch role={role} onChange={setRole} />
    {emailOpen && <form className="card col" onSubmit={signIn}>
      <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input className="input" name="password" type="password" autoComplete="current-password" required /></label>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Signing in" : "Sign in"}</button>
    </form>}
    <GoogleSignIn />
    <div className="row"><Link className="btn btn-soft" href={`/signup${query}`}>Create account</Link>{emailOpen && <Link className="btn btn-soft" href="/forgot">Forgot password?</Link>}</div>
    <Link className="btn btn-ghost" href="/home">Skip for now</Link>
  </div>);
}
