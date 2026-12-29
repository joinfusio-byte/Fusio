"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/auth";

export default function Reset() {
  // undefined while the link in the address is still being read.
  const [signedIn, setSignedIn] = useState<boolean>();
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailed("");
    const { error } = await supabase!.auth.updateUser({ password: String(fields.get("password")) });
    if (!error) return location.assign("/home");
    setBusy(false);
    setFailed(error.code === "same_password" ? "Use a password you have not used before."
      : error.code === "weak_password" ? "Choose a stronger password."
      : "Cannot save the password. Ask for a new link and try again.");
  }
  if (!supabase) return (<><h1>Set a new password</h1><p className="muted">Sign-in is not set up here. Pick a test user at the top of the screen.</p></>);
  if (signedIn === undefined) return (<><h1>Set a new password</h1><p role="status" className="muted">Checking your link</p></>);
  if (!signedIn) return (<><h1>Set a new password</h1><p>This link has expired or was already used.</p><Link className="btn btn-primary" href="/forgot">Send a new link</Link></>);
  return (<>
    <h1>Set a new password</h1>
    <form className="card col" onSubmit={save}>
      <label>New password (8 characters or more)<input className="input" name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : "Save password"}</button>
    </form>
  </>);
}
