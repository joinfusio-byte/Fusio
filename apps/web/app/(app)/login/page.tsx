"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authFor, onAdmin, supabase } from "../../../lib/auth";
import { GoogleSignIn, emailOpen } from "../google";
import { useRole } from "../role-switch";
import { afterSignIn } from "../../../lib/role";

export default function Login() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useRole();
  const [admin, setAdmin] = useState<boolean>();
  useEffect(() => setAdmin(onAdmin()), []);
  const agency = role === "agency";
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
  // Which screen this is comes from the address, so nothing is drawn until it has been read.
  if (admin === undefined) return <div className="auth" />;
  const [title, text] = admin ? ["Fusio Admin", "Sign in with your admin account."]
    : agency ? ["Agency sign in", "Publish campaigns and choose creators."]
    : ["Creator sign in", "Find paid and barter campaigns near you."];
  return (<div className="auth">
    <h1>{title}</h1>
    <p className="muted">{text}</p>
    <div className="card col">
      <GoogleSignIn />
      {emailOpen && <form className="col" onSubmit={signIn}>
        <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input className="input" name="password" type="password" autoComplete="current-password" required /></label>
        {failed && <p role="alert" className="msg err">{failed}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Signing in" : "Sign in"}</button>
      </form>}
    </div>
    {!admin && <>
      {emailOpen && <div className="row"><Link className="btn btn-soft" href={`/signup${query}`}>Create account</Link><Link className="btn btn-soft" href="/forgot">Forgot password?</Link></div>}
      <button type="button" className="btn btn-soft" onClick={() => setRole(agency ? "creator" : "agency")}>{agency ? "I am a creator" : "I am an agency"}</button>
      {!agency && <Link className="btn btn-ghost" href="/home">Browse campaigns first</Link>}
    </>}
  </div>);
}
