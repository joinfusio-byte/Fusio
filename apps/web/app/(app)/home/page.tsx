"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { api, toCard, useLoad, type ApiCampaign, type Me, type Options, apiAll } from "../../../lib/api";
import { Pending, useGuest } from "../load";
import { Intro } from "../../intro";
import { FilterSheet, activeCount, matches, none, toItem } from "../discover/filters";
import { NewHere } from "./new-here";
import { Icon } from "../glyph";
import { profileDone, type Application } from "../../../lib/api";

// Signed-out visitors and accounts without a profile keep the usual order.
const load = async () => {
  const [list, me, options] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me>("creator", "/me").catch(() => null), api<Options>("creator", "/options").catch(() => null)]);
  const profile = me?.creatorProfile ?? null;
  // Counts are extras: if one fails, its tile shows a dash and the campaigns still load.
  const [apps, saved] = profile ? await Promise.all([apiAll<Application>("creator", "/me/applications").catch(() => null), apiAll<ApiCampaign>("creator", "/me/saved").catch(() => null)]) : [null, null];
  const count = (...s: string[]) => apps?.items.filter((a) => s.includes(a.status)).length ?? "–";
  const stats = [["/my-campaigns", "send", count("Applied", "Shortlisted"), "Active applications"], ["/my-campaigns", "done", count("Selected", "Content Submitted", "Approved", "Paid"), "Accepted"], ["/saved", "bookmark", saved?.items.length ?? "–", "Saved"]] as const;
  return { items: list.items, name: me?.name.split(" ")[0] ?? "", stats, profile, categories: options?.categories ?? [] };
};

/** A follower fit counts most, then niche, then area. */
function score(c: ApiCampaign, p: Me["creatorProfile"]) {
  if (!p) return 0;
  const fits = p.followers >= (c.minFollowers ?? 0) && (!c.maxFollowers || p.followers <= c.maxFollowers);
  return (fits ? 4 : 0) + (c.category === p.niche ? 2 : 0) + (c.area.trim().toLowerCase() === p.area.trim().toLowerCase() ? 1 : 0);
}

export default function Home() {
  const guest = useGuest();
  const [f, setF] = useState(none);
  const [sort, setSort] = useState("");
  const sheet = useRef<HTMLDialogElement>(null);
  const q = f.q, cat = f.category || "All";
  const setQ = (v: string) => setF((old) => ({ ...old, q: v }));
  const setCat = (v: string) => setF((old) => ({ ...old, category: v === "All" ? "" : v }));
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  // Featured campaigns come first. The sort is stable, so equal matches stay in deadline order.
  const items = data.items.map(toItem);
  const followers = data.profile?.followers;
  const active = activeCount(f);
  const shown = items.filter((i) => matches(i, f, followers)).sort((a, b) => sort === "pay" ? b.raw.maxPaise - a.raw.maxPaise
    : sort ? (sort === "late" ? -1 : 1) * a.raw.deadline.localeCompare(b.raw.deadline)
    : Number(!!b.raw.featured) - Number(!!a.raw.featured) || score(b.raw, data.profile) - score(a.raw, data.profile)).map((i) => i.card);
  const week = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const soon = data.items.filter((c) => c.deadline <= week).slice(0, 3).map(toCard);
  const hour = new Date().getHours();
  const done = profileDone(data.profile);
  return (<div className={`home${data.profile ? " has-rail" : ""}`}>
    <div className="home-hello">
      <h1>{guest ? "Creator campaigns in Coimbatore" : `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}${data.name ? `, ${data.name}` : ""}`}</h1>
      {!guest && <p className="muted">Ready for your next collaboration?</p>}
    </div>
    {guest && <Intro />}
    <NewHere />
    <div className="home-main">
    <h2>Discover campaigns</h2>
    <div className="home-search">
    <input className="input" aria-label="Search campaigns" placeholder="Search campaigns or locations" value={q} onChange={(e) => setQ(e.target.value)} />
    <button type="button" className="btn btn-outline home-filter" aria-haspopup="dialog" aria-label={active ? `Filters (${active})` : "Filters"} onClick={() => sheet.current?.showModal()}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h11m4 0h1M15 4v4M9 10v4M17 16v4" /></svg>{active > 0 && <b>{active}</b>}</button>
    </div>
    <div className="home-chips">
    <div className="chips">{["All", ...data.categories, "Other"].map((x) => <button key={x} className={`chip${x === cat ? " sel" : ""}`} aria-pressed={x === cat} onClick={() => setCat(x)}>{x}</button>)}</div>
    <button type="button" className="chip chips-next" aria-label="More categories" onClick={(e) => e.currentTarget.previousElementSibling?.scrollBy({ left: 180, behavior: "smooth" })}><Icon name="chevron" /></button>
    </div>
    <div className="home-head"><h2>{data.profile ? "Recommended for you" : "All campaigns"}</h2><Link href="/discover">View all</Link></div>
    <div className="grid g3">{shown.map((c) => <CampaignCard key={c.slug} c={c} heading="h3" />)}</div>
    {!shown.length && <EmptyState title={cat === "All" ? "No campaigns match" : `No ${cat} campaigns right now`}><button type="button" className="btn btn-primary" onClick={() => setF(none)}>Show all campaigns</button></EmptyState>}
    {soon.length > 0 && !q && !active && <><h2>Closing this week</h2><div className="grid g3">{soon.map((c) => <CampaignCard key={c.slug} c={c} heading="h3" />)}</div></>}
    </div>
    {data.profile && <aside className="home-rail" aria-label="Your activity">
      {done < 100 && <Link className="home-profile" href="/profile"><i className="home-avatar"><Icon name="profile" /><Icon name="done" /></i><span><b>Complete your profile</b><small>Get better campaign matches</small><progress max={100} value={done} aria-label="Profile completion" /></span><strong>{done}%</strong><Icon name="chevron" /></Link>}
      <div className="home-stats">{data.stats?.map(([href, icon, n, label]) => <Link key={label} href={href}><Icon name={icon} /><b>{n}</b><small>{label}</small></Link>)}</div>
    </aside>}
    <FilterSheet sheet={sheet} shown={shown.length} items={items} followers={followers} f={f} setF={setF} sort={sort} setSort={setSort} sorts={[["", "Recommended"]]} />
  </div>);
}
