"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../lib/auth";
import { GoogleSignIn, emailOpen } from "../google";
import { RoleSwitch, useRole } from "../role-switch";
import { afterSignIn, readRole } from "../../../lib/role";

export default function SignUp() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [role, setRole] = useRole();
  const query = role ? `?as=${role}` : "";
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailed("");
    const { data, error } = await supabase!.auth.signUp({
      email: String(fields.get("email")),
      password: String(fields.get("password")),
      options: { data: { full_name: String(fields.get("name")).trim() }, emailRedirectTo: `${location.origin}${readRole() === "agency" ? "/agency/new" : "/onboarding"}` },
    });
    // Signed in straight away only when email confirmation is off.
    if (data.session) return location.assign(afterSignIn());
    setBusy(false);
    if (!error) return setSent(true);
    setFailed(error.code === "signup_disabled" ? "New accounts are not open yet."
      : error.code === "weak_password" ? "Choose a stronger password."
      : error.status === 429 ? "Too many attempts. Wait a few minutes and try again."
      : "Cannot create the account right now. Try again.");
  }
  if (!supabase) return (<><h1>Create account</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  // The same words for a new and an existing address, so nobody can check who has an account.
  if (sent) return (<><h1>Check your email</h1><p role="status">If this address can be registered, we have sent it a link to confirm the account.</p><Link className="btn btn-soft" href="/login">Back to sign in</Link></>);
  return (<div className="auth">
    <h1>Create account</h1>
    <RoleSwitch role={role} onChange={setRole} />
    <p className="small">{role === "agency" || role === "brand" ? "After sign-up you register your business. Publishing starts once it is verified." : "After sign-up you set up your creator profile, then apply."}</p>
    {emailOpen && <form className="card col" onSubmit={create}>
      <label>Name<input className="input" name="name" autoComplete="name" maxLength={80} required /></label>
      <label>Email<input className="input" name="email" type="email" autoComplete="email" required /></label>
      <label>Password (8 characters or more)<input className="input" name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
      <p className="muted">By creating an account you confirm that you are 18 or over and accept the <Link href="/terms">terms</Link> and <Link href="/privacy">privacy notice</Link>.</p>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Creating account" : "Create account"}</button>
    </form>}
    <div style={{ minHeight: 104 }}><GoogleSignIn /></div>
    <Link className="btn btn-soft" href={`/login${query}`}>I already have an account</Link>
    <Link className="btn btn-ghost" href="/home">Skip for now</Link>
  </div>);
}
