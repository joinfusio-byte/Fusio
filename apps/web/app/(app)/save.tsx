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
  const guest = useGuest();
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (guest) return setFailed(true);
    const button = e.currentTarget;
    setBusy(true); setFailed(false);
    api("creator", `/me/saved/${id}`, on ? "DELETE" : "PUT").then(() => { setOn(!on); if (!on) flyHeart(button); }, () => setFailed(true)).finally(() => setBusy(false));
  };
  return (<>
    <button type="button" className="btn btn-outline" aria-pressed={on} disabled={busy} onClick={toggle}><svg className="heart" viewBox="0 0 24 24" aria-hidden><path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3.3c0 6.2-8.5 11.2-8.5 11.2Z" /><path className="fill" d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3.3c0 6.2-8.5 11.2-8.5 11.2Z" /></svg>{on ? "Saved" : "Save"}</button>
    {failed && <p role="alert" className="msg err">{guest ? <>Sign in to save campaigns. <Link href="/login">Sign in</Link></> : "Could not save. Try again."}</p>}
  </>);
}
