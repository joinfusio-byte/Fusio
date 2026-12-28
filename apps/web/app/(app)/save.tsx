"use client";
import { useEffect, useState } from "react";
import { api, type ApiCampaign, type Page } from "../../lib/api";

// One request shared by all buttons on a screen.
let pending: Promise<Set<string>> | undefined;
const savedIds = () => (pending ??= api<Page<ApiCampaign>>("creator", "/me/saved").then((r) => new Set(r.items.map((c) => c.id))).finally(() => setTimeout(() => (pending = undefined), 0)));

export function SaveButton({ id }: { id: string }) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => { savedIds().then((ids) => setOn(ids.has(id)), () => {}).finally(() => setBusy(false)); }, [id]);
  const toggle = () => {
    setBusy(true); setFailed(false);
    api("creator", `/me/saved/${id}`, on ? "DELETE" : "PUT").then(() => setOn(!on), () => setFailed(true)).finally(() => setBusy(false));
  };
  return (<>
    <button type="button" className="btn btn-outline" aria-pressed={on} disabled={busy} onClick={toggle}>{on ? "Saved" : "Save"}</button>
    {failed && <p role="alert" className="msg err">Could not save. Sign in and try again.</p>}
  </>);
}
