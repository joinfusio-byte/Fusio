"use client";
import { useState } from "react";
import { api } from "../../../../lib/api";
import { supabase } from "../../../../lib/auth";

export function DeleteAccount() {
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  async function remove(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setFailed("");
    try {
      await api("creator", "/me", "DELETE");
    } catch (error) {
      setBusy(false);
      return setFailed((error as Error).message);
    }
    // The account is gone, so only this browser's session is cleared.
    await supabase?.auth.signOut({ scope: "local" });
    location.assign("/home");
  }
  return (
    <form className="card col" onSubmit={remove}>
      <h2>Delete account</h2>
      <p className="muted">This cannot be undone. Your sign-in, contact details and posts are removed, and unfinished applications are withdrawn or cancelled. Records of approved and paid work are kept without your name.</p>
      <label>Type DELETE to confirm<input className="input" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" /></label>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-outline" disabled={busy || word !== "DELETE"}>{busy ? "Deleting" : "Delete my account"}</button>
    </form>
  );
}
