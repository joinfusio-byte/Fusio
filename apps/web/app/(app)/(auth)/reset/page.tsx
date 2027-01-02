"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/auth";
import { Alert, AuthShell, Field } from "../../../../features/auth/shell";

export default function Reset() {
  // undefined while the link in the address is still being read.
  const [signedIn, setSignedIn] = useState<boolean>();
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (busy) return;
    const bad = String(fields.get("password")).length >= 8 ? "" : "Use 8 characters or more.";
    setInvalid(bad);
    if (bad) return setFailed("");
    setBusy(true);
    setFailed("");
    const { error } = await supabase!.auth.updateUser({ password: String(fields.get("password")) });
    if (!error) return location.assign("/home");
    setBusy(false);
    setFailed(error.code === "same_password" ? "Use a password you have not used before."
      : error.code === "weak_password" ? "Choose a stronger password."
      : "Cannot save the password. Ask for a new link and try again.");
  }
  if (!supabase) return (<><h1>Set a new password</h1><p className="muted">Log-in is not set up here. Pick a test user at the top of the screen.</p></>);
  if (signedIn === undefined) return (<AuthShell brand promises={false}><Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link><h1 className="title">Set a new <b>password.</b></h1><p role="status" className="muted">Checking your link</p></AuthShell>);
  if (!signedIn) return (<AuthShell brand promises={false}><Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link><h1 className="title">Link <b>expired.</b></h1><p className="muted">This link has expired or was already used.</p><Link className="btn btn-primary btn-lg btn-block" href="/forgot">Send a new link</Link></AuthShell>);
  const empty = password.length < 8;
  const submit = <><p className="muted small" id="au-empty" hidden={!empty}>Use 8 characters or more.</p><button type="submit" form="au-form" className="btn btn-primary btn-lg btn-block" disabled={busy || empty} aria-busy={busy} aria-describedby={empty ? "au-empty" : undefined}>{busy ? "Saving" : "Save password"}</button></>;
  return (<AuthShell brand promises={false}>
    <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
    <h1 className="title">Set a new <b>password.</b></h1>
    <p className="muted">Choose a strong one. 8 characters or more.</p>
    <form id="au-form" noValidate onSubmit={save}>
      <Field label="New password" name="password" type="password" autoComplete="new-password" placeholder="Your password" error={invalid} onChange={(e) => setPassword(e.target.value)}><p className="muted small">8 characters or more</p></Field>
      {failed && <Alert><b>{failed}</b></Alert>}
      {submit}
    </form>
  </AuthShell>);
}
