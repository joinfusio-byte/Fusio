"use client";
import { Bookmark } from "@fusio/ui";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useGuest } from "./load";
import { api, apiAll, type ApiCampaign } from "../../lib/api";

// One request shared by all buttons on a screen.
let pending: Promise<Set<string>> | undefined;
const savedIds = () => (pending ??= apiAll<ApiCampaign>("creator", "/me/saved").then((r) => new Set(r.items.map((c) => c.id))).finally(() => setTimeout(() => (pending = undefined), 0)));

export function SaveButton({ id }: { id: string }) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const guest = useGuest();
  // Only ask for the saved list once we know someone is signed in.
  useEffect(() => { if (guest !== false) return; let live = true; savedIds().then((ids) => { if (live) setOn(ids.has(id)); }, () => {}); return () => { live = false; }; }, [id, guest]);
  // The same campaign can be on screen twice, so every button follows each change.
  useEffect(() => {
    const sync = (e: Event) => { const d = (e as CustomEvent<{ id: string; on: boolean }>).detail; if (d.id === id) setOn(d.on); };
    addEventListener("fusio-saved", sync);
    return () => removeEventListener("fusio-saved", sync);
  }, [id]);
  const toggle = () => {
    if (guest) return setFailed(true);
    setBusy(true); setFailed(false);
    api("creator", `/me/saved/${id}`, on ? "DELETE" : "PUT").then(() => { dispatchEvent(new CustomEvent("fusio-saved", { detail: { id, on: !on } })); }, () => setFailed(true)).finally(() => setBusy(false));
  };
  return (<>
    <button type="button" className="icon-btn save-btn" aria-pressed={on} aria-label={on ? "Remove from Saved" : "Save campaign"} title={on ? "Saved" : "Save campaign"} disabled={busy} onClick={toggle}><Bookmark size={20} weight={on ? "fill" : "regular"} aria-hidden /></button>
    {failed && <p role="alert" className="err save-err">{guest ? <>Log in to save campaigns. <Link href="/login">Log in</Link></> : "Could not save. Try again."}</p>}
  </>);
}
