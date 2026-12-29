"use client";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { api, toCard, useLoad, type ApiCampaign, type Me, type Options, apiAll } from "../../../lib/api";
import { Pending } from "../load";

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
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [pay, setPay] = useState(0);
  const [kind, setKind] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  // Featured campaigns come first. The sort is stable, so equal matches stay in deadline order.
  const shown = data.items.filter((c) => c.maxPaise >= pay && (!kind || (kind === "cash" ? c.payType !== "barter" : c.payType === "barter" || c.payType === "mixed"))).sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || score(b, data.profile) - score(a, data.profile)).map(toCard).filter((c) => (cat === "All" || c.category === cat) && `${c.title} ${c.area}`.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <h1>Campaigns in Coimbatore</h1>
    <input className="input" aria-label="Search campaigns" placeholder="Search title or area" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="row">{["All", ...data.categories, "Other"].map((x) => <button key={x} className={`chip${x === cat ? " sel" : ""}`} aria-pressed={x === cat} onClick={() => setCat(x)}>{x}</button>)}</div>
    <div className="grid g2"><label>Pays at least<select className="input" value={pay} onChange={(e) => setPay(Number(e.target.value))}><option value={0}>Any amount</option><option value={300000}>₹3,000</option><option value={500000}>₹5,000</option><option value={1000000}>₹10,000</option></select></label>
    <label>Compensation<select className="input" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All</option><option value="cash">Includes cash</option><option value="barter">Includes barter or product</option></select></label></div>
    {data.profile && <p className="muted small">Featured campaigns come first, then those that match your followers, niche and area.</p>}
    <div className="grid g3">{shown.map((c) => <CampaignCard key={c.slug} c={c} />)}</div>
    {!shown.length && <EmptyState title="No campaigns match"><button type="button" className="btn btn-primary" onClick={() => { setQ(""); setCat("All"); setPay(0); setKind(""); }}>Show all campaigns</button></EmptyState>}
  </>);
}
