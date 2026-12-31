"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CaretRight, Check, CurrencyInr, InstagramLogo, NumberField, PencilSimple, Select, User } from "@fusio/ui";
import { api, isSynced, useLoad, type Me, type Options } from "../../../../lib/api";
import { Pending } from "../../load";

const load = async () => {
  const [me, options] = await Promise.all([api<Me>("creator", "/me"), api<Options>("creator", "/options")]);
  return { ...me, categories: options.categories };
};

/** Creator profile, used by onboarding and the profile screen. */
export function ProfileForm({ heading: Heading = "h1", title, rail }: { heading?: "h1" | "h2"; title?: string; rail?: boolean }) {
  const { data, error, reload } = useLoad(load);
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const ready = !!data;
  const [v, setV] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  // The preview beside the profile form follows what is typed.
  useEffect(() => { if (!rail && Object.keys(v).length) window.dispatchEvent(new CustomEvent("profile-draft", { detail: v })); }, [v, rail]);
  // Read after the custom controls have updated their inputs.
  const read = () => { setTimeout(() => { if (form.current) setV(Object.fromEntries(new FormData(form.current)) as Record<string, string>); }); };
  useEffect(read, [ready]);
  // On a phone, an existing profile starts with only the first section open.
  useEffect(() => {
    if (!rail || !data?.creatorProfile || !matchMedia("(max-width: 767px)").matches) return;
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
      .then(() => { setDirty(false); setResult({ ok: true, text: "Profile saved." }); window.dispatchEvent(new Event("profile-saved")); }, (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.entries(e.fields).map(([field, message]) => `${field}: ${message}`).join(". ") : e.message }))
      .finally(() => setBusy(false));
  }

  // Plain text beside each section title, on the profile screen only.
  const state = (keys: string[]) => {
    if (rail) return null;
    const missing = keys.filter((k) => !v[k]).length;
    return <span className={missing ? "p7-state" : "p7-state ok"}>{missing ? `${missing} empty` : "Done"}</span>;
  };
  const lowest = Math.min(...["reel", "story", "post"].map((k) => Number(v[k]) || Infinity));

  const basics = (
      <details data-done={done[0]} className="sec span" open>
        <summary>{rail && <span className="ob-tile ob-tile-lilac"><User size={19} /></span>}<span className="ob-sec-text">Basics and contact{rail && <small>Name, area, niche, phone</small>}</span>{state(["name", "area", "niche", "phone"])}{rail && (done[0] ? <span className="ob-tick"><Check size={15} /></span> : <CaretRight size={15} className="ob-chev" />)}</summary>
        <div className="form-grid">
      <label>Name<input className="input" name="name" placeholder="Your name" required maxLength={80} defaultValue={profile ? data.name : ""} /></label>
      <label>Area<input className="input" name="area" placeholder="Your neighbourhood" required maxLength={80} defaultValue={profile?.area} /></label>
      <Select label="Main niche" name="niche" defaultValue={profile?.niche} options={niches} onChange={() => { setResult(undefined); setDirty(true); read(); }} />
      <label>Phone or WhatsApp<input className="input" name="phone" placeholder="+91 " type="tel" autoComplete="tel" required maxLength={20} defaultValue={data.phone ?? ""} /></label>
      <p className="muted small span">Shared with an agency only if you are selected.</p>
        </div>
      </details>
  );
  const reach = (
      <details data-done={done[1]} className="sec span" open>
        <summary>{rail && <span className="ob-tile ob-tile-blush"><InstagramLogo size={19} /></span>}<span className="ob-sec-text">Instagram and reach{rail && <small>Handle, followers, views</small>}</span>{state(["instagram", "followers", "avgViews", "engagementRate"])}{rail && (done[1] ? <span className="ob-tick"><Check size={15} /></span> : <CaretRight size={15} className="ob-chev" />)}</summary>
        <div className="form-grid">
      {isSynced(profile?.followersCheckedOn) ? <>
        <input type="hidden" name="instagram" value={profile!.instagram} readOnly />
        <input type="hidden" name="followers" value={profile!.followers} readOnly />
        <input type="hidden" name="avgViews" value={profile!.avgViews ?? ""} readOnly />
        <input type="hidden" name="engagementRate" value={profile!.engagementRate ?? ""} readOnly />
        <p className="span">@{profile!.instagram} is connected. Followers, reel views and engagement are synced from Instagram, so there is nothing to type here.</p>
      </> : <>
        <label>Instagram username<input className="input" name="instagram" placeholder="@yourhandle" required maxLength={100} autoCapitalize="none" spellCheck={false} defaultValue={profile?.instagram} /></label>
        <label>Followers (self-reported)<NumberField name="followers" placeholder="e.g. 12500" min={0} max={1_000_000_000} required defaultValue={profile?.followers} /></label>
        <label>Average reel views (optional, self-reported)<NumberField name="avgViews" placeholder="e.g. 8000" min={0} max={1_000_000_000} defaultValue={profile?.avgViews} /></label>
        <label>Engagement rate in % (optional, self-reported)<NumberField name="engagementRate" placeholder="e.g. 4.5" min={0} max={100} decimal defaultValue={profile?.engagementRate} /></label>
      </>}
      <p className="muted small span">Engagement rate is likes and comments on a typical post, divided by your followers, times 100.</p>
      {rail && !isSynced(profile?.followersCheckedOn) && <p className="ob-note span">These numbers are self-reported and shown as such. Honest numbers get you matched to the right campaigns - agencies check your profile before shortlisting.</p>}
        </div>
      </details>
  );
  const about = (
      <details data-done={done[2]} className="sec span" open>
        <summary>{rail && <span className="ob-tile ob-tile-sky"><PencilSimple size={19} /></span>}<span className="ob-sec-text">About and portfolio{rail && <small>Languages, bio, links</small>}</span>{state(["languages", "bio", "portfolio"])}{rail && (done[2] ? <span className="ob-tick"><Check size={15} /></span> : <CaretRight size={15} className="ob-chev" />)}</summary>
        <div className="form-grid">
      <label>Languages you create in (optional)<input className="input" name="languages" maxLength={100} placeholder="Separate with commas" defaultValue={profile?.languages} /></label>
      <label className="span">About you (optional)<textarea className="input" name="bio" placeholder="What do you make, and who watches it?" rows={3} maxLength={300} defaultValue={profile?.bio} /></label>
      <p className={rail ? "ob-count span" : "p7-count span"}>{(v.bio ?? "").length} / 300</p>
      <label className="span">Portfolio links (optional, up to 5, one per line)<textarea className="input" name="portfolio" rows={3} maxLength={1600} placeholder="One link per line" autoCapitalize="none" spellCheck={false} defaultValue={profile?.portfolio} /></label>
        </div>
      </details>
  );
  const rates = (
      <details data-done={done[3]} className="sec span" open>
        <summary>{rail && <span className="ob-tile ob-tile-sage"><CurrencyInr size={19} /></span>}<span className="ob-sec-text">Rates{rail && <small>Reel, story, post</small>}</span>{state(["reel", "story", "post"])}{rail && (done[3] ? <span className="ob-tick"><Check size={15} /></span> : <CaretRight size={15} className="ob-chev" />)}</summary>
        <div className="form-grid p7-rates">
      {([["reel", "Reel", profile?.reelPaise], ["story", "Story", profile?.storyPaise], ["post", "Post", profile?.postPaise]] as const).map(([name, label, current]) => (
        <label key={name}>{label} rate in ₹ (optional)<NumberField name={name} min={1} max={10_000_000} defaultValue={current ? current / 100 : ""} />{!rail && Number(v[name]) === lowest && <span className="p7-lowest">Lowest - agencies see this</span>}</label>
      ))}
      <p className="muted small span">Agencies you apply to see your lowest rate. The full list shows once they shortlist you.</p>
        </div>
      </details>
  );
  const view = (
    <form onInput={() => { setDirty(true); read(); }} ref={form} className="card form-grid profile-form" onSubmit={save} onInvalidCapture={(e) => (e.target as HTMLElement).closest("details")?.setAttribute("open", "")} onChange={() => { setResult(undefined); setDirty(true); read(); }}>
      {title && <Heading className="span ob-title">Set up your<br /><b>creator profile.</b></Heading>}
      {rail ? <>{basics}{reach}{about}{rates}</> : <>{reach}{rates}{about}{basics}</>}
      <div className="save-bar span">
      {rail && <div className="ob-status">{result ? <>
      {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "done span" : "msg err span"}>{result.text}</p>}
      {result?.ok && <Link className="btn btn-outline span" href="/home">Browse campaigns</Link>}
      </> : "You can come back and edit this anytime."}</div>}
      {!rail && <div className="p7-status">
        {result ? <p role={result.ok ? "status" : "alert"} className={result.ok ? "done" : "msg err"}>{result.text}</p> : <span>{dirty ? "Unsaved changes" : "No changes to save"}</span>}
      </div>}
      <button className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : "Save profile"}</button>
      </div>
      {!rail && result?.ok && <Link className="btn btn-outline span" href="/home">Browse campaigns</Link>}
    </form>
  );
  if (!rail) return view;
  const filled = ["name", "area", "niche", "phone", "instagram", "followers", "languages", "bio", "portfolio", "reel", "story", "post"].filter((k) => v[k]).length;
  const percent = Math.round(filled / 12 * 100);
  const short = (n?: string) => (Number(n) ? new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(Number(n)) : "-");
  return (<div className="ob">
    <span className="ob-logo"><img src="/favicon.svg" alt="" width={32} height={32} />fusio</span>
    <div className="ob-meter"><span>{count} of 4 sections complete</span><b>{percent}%</b><progress max={100} value={percent} aria-label="Profile completeness" /></div>
    {view}
    <aside>
      <div className="ob-preview">
          <span className="ob-avatar" aria-hidden>{v.name?.[0]?.toUpperCase() ?? "?"}</span>
          <h2>{v.name || "Your name"}</h2>
          <p className="ob-sub">{v.area || "Your area"} · {v.instagram ? "@" + v.instagram.replace(/^@/, "") : "@yourhandle"}</p>
          <div className="ob-chips"><span>{v.niche || "Main niche"}</span><span>{v.languages || "Languages"}</span></div>
          <div className="ob-stats"><p><b>{short(v.followers)}</b>Followers ({isSynced(profile?.followersCheckedOn) ? "from Instagram" : "self-reported"})</p><p><b>{short(v.avgViews)}</b>Avg reel views</p></div>
      </div>
      <p className="ob-sub">This is how agencies see you when you apply. Fill the sections and watch it come together.</p>
    </aside>
  </div>);
}
