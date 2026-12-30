"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NumberField, Select } from "@fusio/ui";
import { api, useLoad, type Me, type Options } from "../../../lib/api";
import { Pending } from "../load";

const load = async () => {
  const [me, options] = await Promise.all([api<Me>("creator", "/me"), api<Options>("creator", "/options")]);
  return { ...me, categories: options.categories };
};

/** Creator profile, used by onboarding and the profile screen. */
export function ProfileForm({ heading: Heading = "h1", title, rail }: { heading?: "h1" | "h2"; title: string; rail?: boolean }) {
  const { data, error, reload } = useLoad(load);
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const ready = !!data;
  const [v, setV] = useState<Record<string, string>>({});
  // Read after the custom controls have updated their inputs.
  const read = () => { setTimeout(() => { if (form.current) setV(Object.fromEntries(new FormData(form.current)) as Record<string, string>); }); };
  useEffect(read, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  // On a phone, an existing profile starts with only the first section open.
  useEffect(() => {
    if (!data?.creatorProfile || !matchMedia("(max-width: 767px)").matches) return;
    form.current?.querySelectorAll<HTMLDetailsElement>("details.sec").forEach((d, i) => { d.open = i === 0; });
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!data) return <Pending error={error} retry={reload} />;
  const profile = data.creatorProfile;
  // A niche that was removed from the list stays selectable for those who already have it.
  const niches = profile && !data.categories.includes(profile.niche) ? [...data.categories, profile.niche] : data.categories;

  const done = [["name", "area", "niche", "phone"].every((k) => v[k]), !!(v.instagram && v.followers), !!(v.languages || v.bio || v.portfolio), !!(v.reel || v.story || v.post)];
  const count = done.filter(Boolean).length;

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

  const view = (
    <form onInput={read} ref={form} className="card form-grid profile-form" onSubmit={save} onInvalidCapture={(e) => (e.target as HTMLElement).closest("details")?.setAttribute("open", "")} onChange={() => { setResult(undefined); read(); }}>
      <Heading className="span">{title}</Heading>
      <details data-done={done[0]} className="sec span" open>
        <summary>Basics and contact</summary>
        <div className="form-grid">
      <label>Name<input className="input" name="name" required maxLength={80} defaultValue={profile ? data.name : ""} /></label>
      <label>Area in Coimbatore<input className="input" name="area" required maxLength={80} defaultValue={profile?.area} /></label>
      <Select label="Main niche" name="niche" defaultValue={profile?.niche} options={niches} onChange={() => { setResult(undefined); read(); }} />
      <label>Phone or WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" required maxLength={20} defaultValue={data.phone ?? ""} /></label>
      <p className="muted small span">Shared with an agency only if you are selected.</p>
        </div>
      </details>
      <details data-done={done[1]} className="sec span" open>
        <summary>Instagram and reach</summary>
        <div className="form-grid">
      <label>Instagram username<input className="input" name="instagram" required maxLength={100} autoCapitalize="none" spellCheck={false} defaultValue={profile?.instagram} /></label>
      <label>Followers (self-reported)<NumberField name="followers" min={0} max={1_000_000_000} required defaultValue={profile?.followers} /></label>
      <label>Average reel views (optional, self-reported)<NumberField name="avgViews" min={0} max={1_000_000_000} defaultValue={profile?.avgViews} /></label>
      <label>Engagement rate in % (optional, self-reported)<NumberField name="engagementRate" min={0} max={100} decimal defaultValue={profile?.engagementRate} /></label>
      <p className="muted small span">Engagement rate is likes and comments on a typical post, divided by your followers, times 100.</p>
        </div>
      </details>
      <details data-done={done[2]} className="sec span" open>
        <summary>About and portfolio</summary>
        <div className="form-grid">
      <label>Languages you create in (optional)<input className="input" name="languages" maxLength={100} placeholder="Tamil, English" defaultValue={profile?.languages} /></label>
      <label className="span">About you (optional)<textarea className="input" name="bio" rows={3} maxLength={300} defaultValue={profile?.bio} /></label>
      <label className="span">Portfolio links (optional, up to 5, one per line)<textarea className="input" name="portfolio" rows={3} maxLength={1600} placeholder="https://" autoCapitalize="none" spellCheck={false} defaultValue={profile?.portfolio} /></label>
        </div>
      </details>
      <details data-done={done[3]} className="sec span" open>
        <summary>Rates</summary>
        <div className="form-grid">
      {([["reel", "Reel", profile?.reelPaise], ["story", "Story", profile?.storyPaise], ["post", "Post", profile?.postPaise]] as const).map(([name, label, current]) => (
        <label key={name}>{label} rate in ₹ (optional)<NumberField name={name} min={1} max={10_000_000} defaultValue={current ? current / 100 : ""} /></label>
      ))}
      <p className="muted small span">Agencies you apply to see your lowest rate. The full list shows once they shortlist you.</p>
        </div>
      </details>
      <div className="save-bar span">
      <button className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : "Save profile"}</button>
      </div>
      {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "done span" : "msg err span"}>{result.text}</p>}
      {result?.ok && <Link className="btn btn-outline span" href="/home">Browse campaigns</Link>}
    </form>
  );
  if (!rail) return view;
  return (<div className="p3-profile">
    <div className="p3-meter"><span>{count} of 4 sections complete · {count * 25}%</span><progress max={4} value={count} aria-label="Profile completeness" /></div>
    {view}
    <aside className="p3-box">
      <span className="p3-icon" aria-hidden>{v.name?.[0]?.toUpperCase() ?? "?"}</span>
      <h2>{v.name || "Your name"}</h2>
      <p>{v.area || "Area in Coimbatore"} · {v.instagram ? "@" + v.instagram.replace(/^@/, "") : "@yourhandle"}</p>
      <p><mark>{v.niche || "Main niche"}</mark> {v.languages}</p>
      <p><b>{v.followers || "—"}</b> followers (self-reported)</p>
      <p><b>{v.avgViews || "—"}</b> average reel views</p>
      <p className="p3-sub">This is how agencies see you when you apply.</p>
    </aside>
  </div>);
}
