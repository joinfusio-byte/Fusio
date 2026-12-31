"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CaretRight, Check, CurrencyInr, InstagramLogo, NumberField, PencilSimple, Select, SlidersHorizontal, User } from "@fusio/ui";
import { api, isSynced, useLoad, type Me, type Options } from "../../../../lib/api";
import { Pending } from "../../load";
import "../../../../features/onboarding/onboarding.css";

const load = async () => {
  const [me, options] = await Promise.all([api<Me>("creator", "/me"), api<Options>("creator", "/options")]);
  return { ...me, categories: options.categories };
};

/** Creator profile, used by onboarding and the profile screen. */
export function ProfileForm({ heading: Heading = "h1", title, rail, reachExtra, account }: { heading?: "h1" | "h2"; title?: string; rail?: boolean; reachExtra?: React.ReactNode; account?: React.ReactNode }) {
  const { data, error, reload } = useLoad(load);
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const ready = !!data;
  const [v, setV] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  // The preview beside the profile form follows what is typed.
  useEffect(() => { if (!rail && Object.keys(v).length) window.dispatchEvent(new CustomEvent("profile-draft", { detail: v })); }, [v, rail]);
  // Read after the custom controls have updated their inputs.
  const read = () => { setTimeout(() => { if (form.current) setV(Object.fromEntries(new FormData(form.current)) as Record<string, string>); }); };
  useEffect(read, [ready]);
  // Desktop onboarding shows one step beside the step list. It starts on the first unfinished one.
  const [step, setStep] = useState<number>();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = matchMedia("(min-width: 1024px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (step !== undefined || !Object.keys(v).length) return;
    const all = (keys: string[]) => keys.every((k) => v[k]);
    const filled = rail
      ? [all(["name", "area", "niche", "phone"]), all(["instagram", "followers"]), !!(v.languages || v.bio || v.portfolio), !!(v.reel || v.story || v.post)]
      : [all(["name", "area", "niche", "phone"]), all(["instagram", "followers", "avgViews", "engagementRate"]), all(["languages", "bio", "portfolio"]), all(["reel", "story", "post"])];
    // The profile screen lists reach first, onboarding lists basics first.
    setStep((rail ? [0, 1, 2, 3] : [1, 3, 2, 0]).find((i) => !filled[i]) ?? (rail ? 0 : 1));
  }, [v, rail, step]);
  const active = step ?? (rail ? 0 : 1);
  useEffect(() => {
    if (!wide || step === undefined) return;
    const panel = (box.current ?? form.current)?.querySelector<HTMLDetailsElement>(`details[data-step="${active}"]`);
    if (panel) panel.open = true;
  }, [wide, step, active, ready]);
  // "Add reel rate" and the like must show the step that holds the field.
  useEffect(() => {
    const go = (e: Event) => {
      const card = form.current?.querySelector(`[name="${(e as CustomEvent<string>).detail}"]`)?.closest("details");
      if (card) flushSync(() => setStep(Number(card.dataset.step)));
    };
    addEventListener("profile-jump", go);
    return () => removeEventListener("profile-jump", go);
  }, []);
  if (!data) return <Pending error={error} retry={reload} />;
  const profile = data.creatorProfile;
  // A niche that was removed from the list stays selectable for those who already have it.
  const niches = profile && !data.categories.includes(profile.niche) ? [...data.categories, profile.niche] : data.categories;

  const done = [["name", "area", "niche", "phone"].every((k) => v[k]), !!(v.instagram && v.followers), !!(v.languages || v.bio || v.portfolio), !!(v.reel || v.story || v.post)];
  const count = done.filter(Boolean).length;
  const next = done.indexOf(false);
  // Both screens use the same rows: closed, one open at a time, each showing what is filled.
  const fields = [["name", "area", "niche", "phone"], ["instagram", "followers", "avgViews", "engagementRate"], ["languages", "bio", "portfolio"], ["reel", "story", "post"]];
  const empty = fields.map((keys) => keys.filter((k) => !v[k]).length);
  const complete = rail ? done : empty.map((n) => !n);
  const sec = (i: number) => ({ "data-done": complete[i], "data-next": (rail && i === next) || undefined, name: rail ? "ob-step" : "pf-step", "data-step": i, "data-active": i === active || undefined, onToggle: (e: React.SyntheticEvent<HTMLDetailsElement>) => { if (!wide && e.currentTarget.open) setStep(i); } });
  // On desktop the card title is a heading, not a toggle.
  const still = (e: React.MouseEvent) => { if (wide) e.preventDefault(); };
  const hint = (i: number, blank: string, filled: string) => <small>{!rail ? (empty[i] ? `${empty[i]} empty` : "Done") : done[i] ? filled : i === next ? "Next step" : blank}</small>;
  const mark = (i: number) => (complete[i] ? <span className="ob-tick"><Check size={16} aria-label="Done" /></span> : <CaretRight size={15} className="ob-chev" />);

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

  const lowest = Math.min(...["reel", "story", "post"].map((k) => Number(v[k]) || Infinity));

  const short = (n?: string) => (Number(n) ? new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(Number(n)) : "0");
  const from = Number.isFinite(lowest) ? `From ₹${lowest.toLocaleString("en-IN")}` : "";

  const basics = (
      <details {...sec(0)} className="sec span">
        <summary onClick={still}><span className="ob-tile ob-tile-lilac"><User size={19} /></span><span className="ob-sec-text">Basics and contact{hint(0, "Name, area, niche, phone", [v.name, v.niche].join(" · "))}</span>{mark(0)}</summary>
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
      <details {...sec(1)} className="sec span">
        <summary onClick={still}><span className="ob-tile ob-tile-blush"><InstagramLogo size={19} /></span><span className="ob-sec-text">Instagram and reach{hint(1, "Handle, followers, views", `${short(v.followers)} followers`)}</span>{mark(1)}</summary>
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
      {reachExtra && <div className="span pfs-extra">{reachExtra}</div>}
      {rail && !isSynced(profile?.followersCheckedOn) && <p className="ob-note span">These numbers are self-reported and shown as such. Honest numbers get you matched to the right campaigns - agencies check your profile before shortlisting.</p>}
        </div>
      </details>
  );
  const about = (
      <details {...sec(2)} className="sec span">
        <summary onClick={still}><span className="ob-tile ob-tile-sky"><PencilSimple size={19} /></span><span className="ob-sec-text">About and portfolio{hint(2, "Languages, bio, links", v.languages || "Added")}</span>{mark(2)}</summary>
        <div className="form-grid">
      <label>Languages you create in (optional)<input className="input" name="languages" maxLength={100} placeholder="Separate with commas" defaultValue={profile?.languages} /></label>
      <label className="span">About you (optional)<textarea className="input" name="bio" placeholder="What do you make, and who watches it?" rows={3} maxLength={300} defaultValue={profile?.bio} /></label>
      <p className={rail ? "ob-count span" : "p7-count span"}>{(v.bio ?? "").length} / 300</p>
      <label className="span">Portfolio links (optional, up to 5, one per line)<textarea className="input" name="portfolio" rows={3} maxLength={1600} placeholder="One link per line" autoCapitalize="none" spellCheck={false} defaultValue={profile?.portfolio} /></label>
        </div>
      </details>
  );
  const rates = (
      <details {...sec(3)} className="sec span">
        <summary onClick={still}><span className="ob-tile ob-tile-sage"><CurrencyInr size={19} /></span><span className="ob-sec-text">Rates{hint(3, "Reel, story, post", from)}</span>{mark(3)}</summary>
        <div className="form-grid p7-rates">
      {([["reel", "Reel", profile?.reelPaise], ["story", "Story", profile?.storyPaise], ["post", "Post", profile?.postPaise]] as const).map(([name, label, current]) => (
        <label key={name}>{label} rate in ₹ (optional)<NumberField name={name} min={1} max={10_000_000} defaultValue={current ? current / 100 : ""} />{!rail && Number(v[name]) === lowest && <span className="p7-lowest">Lowest - agencies see this</span>}</label>
      ))}
      <p className="muted small span">Agencies you apply to see your lowest rate. The full list shows once they shortlist you.</p>
        </div>
      </details>
  );
  const view = (
    <form onInput={() => { setDirty(true); read(); }} ref={form} className="card form-grid profile-form" onSubmit={save} onInvalidCapture={(e) => {
      // One card is open at a time, so only the first invalid field may open its card.
      if (e.target === form.current?.querySelector("input:invalid, textarea:invalid, select:invalid")) {
        const card = (e.target as HTMLElement).closest("details");
        // Show the card before the browser tries to focus the field.
        if (card) flushSync(() => setStep(Number(card.dataset.step)));
        card?.setAttribute("open", "");
      }
    }} onChange={() => { setResult(undefined); setDirty(true); read(); }}>
      {rail ? <>{basics}{reach}{about}{rates}</> : <>{reach}{rates}{about}{basics}</>}
      <div className={!rail && (dirty || result) ? "save-bar span dirty" : "save-bar span"}>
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
  if (!rail) {
    const tabs = [
      [1, "Instagram and reach", InstagramLogo, "blush"],
      [3, "Rates", CurrencyInr, "sage"],
      [2, "About and portfolio", PencilSimple, "sky"],
      [0, "Basics and contact", User, "lilac"],
    ] as const;
    return (<div className="pfs" ref={box} data-open={active}>
      <nav className="ob-steps" aria-label="Profile sections">
        {tabs.map(([i, label, Icon, tone]) => (
          <button key={label} type="button" aria-current={i === active ? "step" : undefined} onClick={() => setStep(i)}>
            <span className={`ob-tile ob-tile-${tone}`}><Icon size={19} /></span>
            <span className="ob-sec-text">{label}{hint(i, "", "")}</span>
            {complete[i] && <span className="ob-tick"><Check size={16} aria-label="Done" /></span>}
          </button>
        ))}
        {account && <button type="button" aria-current={active === 4 ? "step" : undefined} onClick={() => setStep(4)}>
          <span className="ob-tile ob-tile-tan"><SlidersHorizontal size={19} /></span>
          <span className="ob-sec-text">Account and privacy</span>
        </button>}
      </nav>
      <div className="pfs-main">
        {view}
        {account && <details className="sec pfs-account" name="pf-step" data-step={4} data-active={active === 4 || undefined} onToggle={(e) => { if (!wide && e.currentTarget.open) setStep(4); }}>
          <summary onClick={still}><span className="ob-tile ob-tile-tan"><SlidersHorizontal size={19} /></span><span className="ob-sec-text">Account and privacy</span><CaretRight size={15} className="ob-chev" /></summary>
          <div className="col">{account}</div>
        </details>}
      </div>
    </div>);
  }
  const percent = count * 25;
  const steps = [
    ["Basics and contact", User, "lilac", hint(0, "Name, area, niche, phone", [v.name, v.niche].join(" · "))],
    ["Instagram and reach", InstagramLogo, "blush", hint(1, "Handle, followers, views", `${short(v.followers)} followers`)],
    ["About and portfolio", PencilSimple, "sky", hint(2, "Languages, bio, links", v.languages || "Added")],
    ["Rates", CurrencyInr, "sage", hint(3, "Reel, story, post", from)],
  ] as const;
  return (<div className="ob">
    <header className="ob-head">
      {title && <Heading className="ob-title">Set up your<br /><b>creator profile.</b></Heading>}
      <div className="ob-meter"><span>{count} of 4 complete</span><b>{percent}%</b><progress max={100} value={percent} aria-label="Profile completeness" /></div>
      <nav className="ob-steps" aria-label="Profile steps">
        {steps.map(([label, Icon, tone, text], i) => (
          <button key={label} type="button" aria-current={i === active ? "step" : undefined} onClick={() => setStep(i)}>
            <span className={`ob-tile ob-tile-${tone}`}><Icon size={19} /></span>
            <span className="ob-sec-text">{label}{text}</span>
            {done[i] && <span className="ob-tick"><Check size={16} aria-label="Done" /></span>}
          </button>
        ))}
      </nav>
    </header>
    {view}
  </div>);
}
