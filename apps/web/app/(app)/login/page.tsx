"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../lib/auth";
import { GoogleSignIn, emailOpen } from "../google";

export default function Login() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailed("");
    const { error } = await supabase!.auth.signInWithPassword({ email: String(fields.get("email")), password: String(fields.get("password")) });
    // Only back to a campaign page, so a link cannot send someone to another site after signing in.
    const next = new URLSearchParams(location.search).get("next") ?? "";
    if (!error) return location.assign(/^\/campaigns\/[a-z0-9-]+$/i.test(next) ? next : "/home");
    setBusy(false);
    setFailed(error.status === 400 ? "Wrong email or password." : "Cannot sign in right now. Try again.");
  }
  if (!supabase) return (<><h1>Sign in</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  return (<>
    <h1>Sign in</h1>
    {emailOpen && <form className="card col" onSubmit={signIn}>
      <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input className="input" name="password" type="password" autoComplete="current-password" required /></label>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
    </form>}
    <GoogleSignIn to="/home" />
    <div className="row"><Link className="btn btn-soft" href="/signup">Create account</Link>{emailOpen && <Link className="btn btn-soft" href="/forgot">Forgot password?</Link>}</div>
  </>);
}
