"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../../lib/auth";
import { emailOpen, googleOn } from "../../google";
import { useRole } from "../../role-switch";
import { Alert, AuthShell, Field, OneCard, Roles, Sent, emailError } from "../../../../features/auth/shell";
import { afterSignIn, readRole } from "../../../../lib/role";

export default function SignUp() {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [password, setPassword] = useState("");
  const [typed, setTyped] = useState({ name: "", email: "" });
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [role, setRole] = useRole();
  const query = role ? `?as=${role}` : "";
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (busy) return;
    const found = {
      name: String(fields.get("name")).trim() ? "" : "Enter your name.",
      email: emailError(String(fields.get("email"))),
      password: password.length >= 8 ? "" : "Use 8 characters or more.",
    };
    setErrors(found);
    if (found.name || found.email || found.password) return setFailed("");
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
    if (!error) return setSent(String(fields.get("email")));
    setFailed(error.code === "signup_disabled" ? "New accounts are not open yet."
      : error.code === "weak_password" ? "Choose a stronger password."
      : error.status === 429 ? "Too many attempts. Wait a few minutes and try again."
      : "Cannot create the account right now. Try again.");
  }
  if (!supabase) return (<><h1>Create account</h1><p className="muted">Log-in is not set up here. Pick a test user at the top of the screen.</p></>);
  if (!emailOpen) return <OneCard />;
  // The same words for a new and an existing address, so nobody can check who has an account.
  if (sent) return <Sent text="If this address can be registered, we have sent it a link to confirm the account." email={sent} back={`/login${query}`} />;
  const side = role || "creator";
  const level = password.length >= 12 && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password) ? 3
    : password.length >= 8 && /[0-9]/.test(password) && /[a-zA-Z]/.test(password) ? 2
    : password.length >= 8 ? 1 : 0;
  const hint = ["Use 8 characters or more.", "Okay - 8 characters reached. Add numbers to make it stronger.", "Good password.", "Strong password."][level];
  const empty = !typed.name.trim() || !typed.email.trim() || password.length < 8;
  const submit = <><p className="muted small" id="au-empty" hidden={!empty}>Add your name, email and a password of 8 characters or more.</p><button type="submit" form="au-form" className="btn btn-primary btn-lg btn-block" disabled={busy || empty} aria-busy={busy} aria-describedby={empty ? "au-empty" : undefined}>{busy ? "Creating account" : "Create account"}</button></>;
  const headline = side === "creator" ? <>Your next <br /><b>brand deal.</b></> : side === "brand" ? <>Your next creator <br /><b>is nearby.</b></> : <>Run campaigns <br /><b>for many brands.</b></>;
  const lede = side === "creator" ? "Paid deals near you. No follower minimum." : side === "brand" ? "Hire local creators for your business." : "Publish campaigns and choose creators.";
  return (<AuthShell brand promises={false}>
    <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
    <span className="fa-free-pill badge b-neutral">Free for everyone</span>
    <h1 className="title">{headline}</h1>
    <p className="muted">{lede}</p>
    <div className="fa-pick-role">
      <p>I am a</p>
      <Roles role={side} onChange={(next) => { setRole(next); setFailed(""); setErrors({}); }} />
    </div>
    <p className="fa-terms muted small">By continuing with Google, you {emailOpen ? "" : "confirm that you are 18 or over and "}agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
    {emailOpen && <>
      {googleOn && <div className="fa-divider muted small">or with email</div>}
      <form id="au-form" noValidate onSubmit={create}>
        <Field label="Your name" name="name" autoComplete="name" maxLength={80} placeholder="Full name" error={errors.name} onChange={(e) => setTyped({ ...typed, name: e.target.value })} />
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email} onChange={(e) => setTyped({ ...typed, email: e.target.value })} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password}>
          <div className="fa-strength" aria-hidden="true">{[1, 2, 3].map((i) => <i key={i} className={level >= i ? `on${level}` : ""} />)}</div>
          <p className="muted small">{hint}</p>
        </Field>
        <p className="fa-terms muted small">By creating an account you confirm that you are 18 or over and accept the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
        {failed && <Alert><b>{failed}</b></Alert>}
        {submit}
      </form>
    </>}
    <p className="fa-center">Already have an account? <Link href={`/login${query}`}>Log in</Link></p>
  </AuthShell>);
}
