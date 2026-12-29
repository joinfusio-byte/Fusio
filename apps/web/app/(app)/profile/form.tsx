"use client";
import Link from "next/link";
import { useState } from "react";
import { api, useLoad, type Me, type Options } from "../../../lib/api";
import { Pending } from "../load";

const load = async () => {
  const [me, options] = await Promise.all([api<Me>("creator", "/me"), api<Options>("creator", "/options")]);
  return { ...me, categories: options.categories };
};

/** Creator profile, used by onboarding and the profile screen. */
export function ProfileForm({ title }: { title: string }) {
  const { data, error, reload } = useLoad(load);
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  if (!data) return <Pending error={error} retry={reload} />;
  const profile = data.creatorProfile;
  // A niche that was removed from the list stays selectable for those who already have it.
  const niches = profile && !data.categories.includes(profile.niche) ? [...data.categories, profile.niche] : data.categories;

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const value = (name: string) => String(f.get(name) ?? "");
    const paise = (name: string) => (value(name) ? Math.round(Number(value(name)) * 100) : null);
    setBusy(true);
    setResult(undefined);
    api("creator", "/me/creator-profile", "PUT", { name: value("name"), area: value("area"), niche: value("niche"), followers: Number(value("followers")), avgViews: value("avgViews") ? Number(value("avgViews")) : null, engagementRate: value("engagementRate") ? Number(value("engagementRate")) : null, instagram: value("instagram"), bio: value("bio"), languages: value("languages"), portfolio: value("portfolio").split(/\s+/).filter(Boolean), reelPaise: paise("reel"), storyPaise: paise("story"), postPaise: paise("post"), phone: value("phone") })
      .then(() => { setResult({ ok: true, text: "Profile saved." }); window.dispatchEvent(new Event("profile-saved")); }, (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.entries(e.fields).map(([field, message]) => `${field}: ${message}`).join(". ") : e.message }))
      .finally(() => setBusy(false));
  }

  return (
    <form className="card col" onSubmit={save} onChange={() => setResult(undefined)}>
      <h1>{title}</h1>
      <label>Name<input className="input" name="name" required maxLength={80} defaultValue={profile ? data.name : ""} /></label>
      <label>Area in Coimbatore<input className="input" name="area" required maxLength={80} defaultValue={profile?.area} /></label>
      <label>Main niche<select className="input" name="niche" defaultValue={profile?.niche}>{niches.map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Instagram username<input className="input" name="instagram" required maxLength={100} autoCapitalize="none" spellCheck={false} defaultValue={profile?.instagram} /></label>
      <label>Followers (self-reported)<input className="input" name="followers" type="number" min="0" max="1000000000" required defaultValue={profile?.followers} /></label>
      <label>Average reel views (optional, self-reported)<input className="input" name="avgViews" type="number" min="0" max="1000000000" defaultValue={profile?.avgViews ?? ""} /></label>
      <label>Engagement rate in % (optional, self-reported)<input className="input" name="engagementRate" type="number" min="0" max="100" step="any" defaultValue={profile?.engagementRate ?? ""} /></label>
      <p className="muted small">Engagement rate is likes and comments on a typical post, divided by your followers, times 100.</p>
      <label>Languages you create in (optional)<input className="input" name="languages" maxLength={100} placeholder="Tamil, English" defaultValue={profile?.languages} /></label>
      <label>About you (optional)<textarea className="input" name="bio" rows={3} maxLength={300} defaultValue={profile?.bio} /></label>
      <label>Portfolio links (optional, up to 5, one per line)<textarea className="input" name="portfolio" rows={3} maxLength={1600} placeholder="https://" autoCapitalize="none" spellCheck={false} defaultValue={profile?.portfolio} /></label>
      {([["reel", "Reel", profile?.reelPaise], ["story", "Story", profile?.storyPaise], ["post", "Post", profile?.postPaise]] as const).map(([name, label, current]) => (
        <label key={name}>{label} rate in ₹ (optional)<input className="input" name={name} type="number" min="1" max="10000000" defaultValue={current ? current / 100 : ""} /></label>
      ))}
      <p className="muted small">Agencies you apply to see your lowest rate. The full list shows once they shortlist you.</p>
      <label>Phone or WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" required maxLength={20} defaultValue={data.phone ?? ""} /></label>
      <p className="muted">Shared with an agency only if you are selected.</p>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Saving" : "Save profile"}</button>
      {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? undefined : "msg err"}>{result.text}</p>}
      {result?.ok && <Link className="btn btn-outline" href="/home">Browse campaigns</Link>}
    </form>
  );
}
