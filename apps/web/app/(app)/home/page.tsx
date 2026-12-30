"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { api, toCard, useLoad, type ApiCampaign, type Me, type Options, apiAll } from "../../../lib/api";
import { Pending, useGuest } from "../load";
import { Intro } from "../../intro";
import { NewHere } from "./new-here";

// Signed-out visitors and accounts without a profile keep the usual order.
const load = async () => {
  const [list, me, options] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me>("creator", "/me").catch(() => null), api<Options>("creator", "/options").catch(() => null)]);
  return { items: list.items, profile: me?.creatorProfile ?? null, categories: options?.categories ?? [] };
};

/** A follower fit counts most, then niche, then area. */
function score(c: ApiCampaign, p: Me["creatorProfile"]) {
  if (!p) return 0;
  const fits = p.followers >= (c.minFollowers ?? 0) && (!c.maxFollowers || p.followers <= c.maxFollowers);
  return (fits ? 4 : 0) + (c.category === p.niche ? 2 : 0) + (c.area.trim().toLowerCase() === p.area.trim().toLowerCase() ? 1 : 0);
}

export default function Home() {
  const guest = useGuest();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  // Featured campaigns come first. The sort is stable, so equal matches stay in deadline order.
  const shown = [...data.items].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || score(b, data.profile) - score(a, data.profile)).map(toCard).filter((c) => (cat === "All" || c.category === cat) && `${c.title} ${c.area}`.toLowerCase().includes(q.toLowerCase()));
  const week = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const soon = data.items.filter((c) => c.deadline <= week).slice(0, 3).map(toCard);
  return (<>
    <h1>{guest ? "Creator campaigns in Coimbatore" : "Home"}</h1>
    {guest && <Intro />}
    <NewHere />
    <input className="input" aria-label="Search campaigns" placeholder="Search title or area" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="chips">{["All", ...data.categories, "Other"].map((x) => <button key={x} className={`chip${x === cat ? " sel" : ""}`} aria-pressed={x === cat} onClick={() => setCat(x)}>{x}</button>)}</div>
    <Link className="btn btn-outline" href="/discover">Search with all filters</Link>
    {soon.length > 0 && !q && cat === "All" && <><h2>Closing this week</h2><div className="grid g3">{soon.map((c) => <CampaignCard key={c.slug} c={c} heading="h3" />)}</div></>}
    <h2>{data.profile ? "For you" : "All campaigns"}</h2>
    {data.profile && <p className="muted small">Featured campaigns come first, then those that match your followers, niche and area.</p>}
    <div className="grid g3">{shown.map((c) => <CampaignCard key={c.slug} c={c} heading="h3" />)}</div>
    {!shown.length && <EmptyState title={cat === "All" ? "No campaigns match" : `No ${cat} campaigns right now`}><button type="button" className="btn btn-primary" onClick={() => { setQ(""); setCat("All"); }}>Show all campaigns</button></EmptyState>}
  </>);
}
