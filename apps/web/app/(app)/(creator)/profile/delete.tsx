"use client";
import { useState } from "react";
import { ConfirmDialog } from "@fusio/ui";
import { api } from "../../../../lib/api";
import { supabase } from "../../../../lib/auth";

const warning = "This cannot be undone. Your sign-in, contact details and posts are removed, and unfinished applications are withdrawn or cancelled. Records of approved and paid work are kept without your name.";

export function DeleteAccount({ modal }: { modal?: boolean }) {
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  async function remove(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (busy) return;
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
  if (modal) return (
    <section className="card col st-danger" aria-label="Delete account">
      <h2>Delete account</h2>
      <p>{warning}</p>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {busy ? <p role="status">Deleting</p> : <ConfirmDialog danger word="DELETE" trigger="Delete my account" title="Delete your account?" onConfirm={() => void remove()}>{warning}</ConfirmDialog>}
    </section>
  );
  return (
    <form className="card col pf-delete" onSubmit={remove}>
      <h2>Delete account</h2>
      <p>{warning}</p>
      <label>Type DELETE to confirm<input className="input" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" /></label>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button type="submit" className="btn btn-outline" disabled={busy || word !== "DELETE"}>{busy ? "Deleting" : "Delete my account"}</button>
    </form>
  );
}
