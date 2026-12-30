"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useGuest } from "./load";
import { flyHeart } from "@fusio/ui";
import { api, apiAll, type ApiCampaign } from "../../lib/api";

// One request shared by all buttons on a screen.
let pending: Promise<Set<string>> | undefined;
const savedIds = () => (pending ??= apiAll<ApiCampaign>("creator", "/me/saved").then((r) => new Set(r.items.map((c) => c.id))).finally(() => setTimeout(() => (pending = undefined), 0)));

export function SaveButton({ id }: { id: string }) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => { savedIds().then((ids) => setOn(ids.has(id)), () => {}).finally(() => setBusy(false)); }, [id]);
  // The same campaign can be on screen twice, so every button follows each change.
  useEffect(() => {
    const sync = (e: Event) => { const d = (e as CustomEvent<{ id: string; on: boolean }>).detail; if (d.id === id) setOn(d.on); };
    addEventListener("fusio-saved", sync);
    return () => removeEventListener("fusio-saved", sync);
  }, [id]);
  const guest = useGuest();
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (guest) return setFailed(true);
    const button = e.currentTarget;
    setBusy(true); setFailed(false);
    api("creator", `/me/saved/${id}`, on ? "DELETE" : "PUT").then(() => { dispatchEvent(new CustomEvent("fusio-saved", { detail: { id, on: !on } })); if (!on) flyHeart(button); }, () => setFailed(true)).finally(() => setBusy(false));
  };
  return (<>
    <button type="button" className="btn btn-outline" aria-pressed={on} disabled={busy} onClick={toggle}><svg viewBox="0 0 24 24" width="18" height="18" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><path d="M6 3h12v18l-6-4-6 4z" /></svg>{on ? "Saved" : "Save"}</button>
    {failed && <p role="alert" className="msg err">{guest ? <>Sign in to save campaigns. <Link href="/login">Sign in</Link></> : "Could not save. Try again."}</p>}
  </>);
}
