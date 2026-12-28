"use client";
import Link from "next/link";
import { useState } from "react";
import { api, useLoad, type Me } from "../../../lib/api";
import { Pending } from "../load";

const NICHES = ["Food", "Beauty", "Fashion", "Lifestyle"];
const load = () => api<Me>("creator", "/me");

/** Creator profile, used by onboarding and the profile screen. */
export function ProfileForm({ title }: { title: string }) {
  const { data, error, reload } = useLoad(load);
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  if (!data) return <Pending error={error} retry={reload} />;
  const profile = data.creatorProfile;

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const value = (name: string) => String(f.get(name) ?? "");
    setBusy(true);
    setResult(undefined);
    api("creator", "/me/creator-profile", "PUT", { name: value("name"), area: value("area"), niche: value("niche"), followers: Number(value("followers")), instagram: value("instagram"), phone: value("phone") })
      .then(() => setResult({ ok: true, text: "Profile saved." }), (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.entries(e.fields).map(([field, message]) => `${field}: ${message}`).join(". ") : e.message }))
      .finally(() => setBusy(false));
  }

  return (
    <form className="card col" onSubmit={save} onChange={() => setResult(undefined)}>
      <h1>{title}</h1>
      <label>Name<input className="input" name="name" required maxLength={80} defaultValue={profile ? data.name : ""} /></label>
      <label>Area in Coimbatore<input className="input" name="area" required maxLength={80} defaultValue={profile?.area} /></label>
      <label>Main niche<select className="input" name="niche" defaultValue={profile?.niche}>{NICHES.map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Instagram username<input className="input" name="instagram" required maxLength={100} autoCapitalize="none" spellCheck={false} defaultValue={profile?.instagram} /></label>
      <label>Followers (self-reported)<input className="input" name="followers" type="number" min="0" max="1000000000" required defaultValue={profile?.followers} /></label>
      <label>Phone or WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" required maxLength={20} defaultValue={data.phone ?? ""} /></label>
      <p className="muted">Shared with an agency only if you are selected.</p>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Saving" : "Save profile"}</button>
      {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? undefined : "msg err"}>{result.text}</p>}
      {result?.ok && <Link className="btn btn-outline" href="/home">Browse campaigns</Link>}
    </form>
  );
}
