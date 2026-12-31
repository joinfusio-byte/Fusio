"use client";
import { Hero } from "../../hero";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FilterButton, FilterFields, FilterSheet, activeCount, matches, none, order, toItem, type Filters } from "./filters";
import { CampaignCard, CardSkeletons } from "../../../../features/campaigns/card";
import { api, profileDone, useLoad, type ApiCampaign, type Me, apiAll } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import { Icon } from "../../glyph";
import "../../../../features/campaigns/discover.css";

const load = async () => {
  const [list, me] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me>("creator", "/me").catch(() => null)]);
  const saved = me?.creatorProfile ? await apiAll<ApiCampaign>("creator", "/me/saved").catch(() => null) : null;
  return { items: list.items.map(toItem), profile: me?.creatorProfile, saved: saved?.items.length };
};

const LABELS: Record<keyof Filters, string> = { q: "search", city: "city", area: "area", category: "category", pay: "compensation", min: "minimum pay", max: "maximum pay", days: "deadline", followers: "follower count", fits: "follower fit" };

// Phones get the filters in a bottom sheet (same width as the bottom menu in components.css).
const PHONE = "(max-width:767px)";
const watchPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const isPhone = () => window.matchMedia(PHONE).matches;

export default function Discover() {
  const guest = useGuest();
  const [f, setF] = useState(none);
  useEffect(() => { const p = new URLSearchParams(location.search); const q = p.get("q") ?? "", area = p.get("area") ?? "", days = p.get("days") ?? ""; if (q || area || days) setF((old) => ({ ...old, q, area, days })); }, []);
  const [sort, setSort] = useState("");
  const [change, setChange] = useState(0);
  useEffect(() => {
    const count = (e: Event) => setChange((n) => n + ((e as CustomEvent<{ on: boolean }>).detail.on ? 1 : -1));
    addEventListener("fusio-saved", count);
    return () => removeEventListener("fusio-saved", count);
  }, []);
  const phone = useSyncExternalStore(watchPhone, isPhone, () => false);
  const sheet = useRef<HTMLDialogElement>(null);
  const { data, error, reload } = useLoad(load, true);
  if (!data) return error ? <Pending error={error} retry={reload} /> : <CardSkeletons />;
  const { items, profile, saved } = data;
  const followers = profile?.followers;
  const shown = order(items.filter((i) => matches(i, f, followers)), sort, profile);
  // For an empty result: how many would show if one filter were cleared.
  const suggestions = shown.length ? [] : (Object.keys(none) as (keyof Filters)[]).filter((key) => key !== "followers" && f[key] !== none[key])
    .map((key) => ({ key, count: items.filter((i) => matches(i, { ...f, [key]: none[key] }, followers)).length })).filter((s) => s.count);
  const active = activeCount(f);
  const filterProps = { items, followers, f, setF, sort, setSort };
  // Visitors have no applications or saved list, so they get no tabs.
  const tabs = guest === false && (
    <nav className="seg-x" aria-label="Campaign views">
      <Link href="/discover" aria-current="page">Discover</Link>
      <Link href="/my-campaigns">Mine</Link>
      <Link href="/saved">Saved{saved !== undefined && <b className="p4-count">{saved + change}</b>}</Link>
    </nav>
  );
  // With nothing open, one next step: finish the profile, or go to Circles.
  const [href, action] = guest ? ["/signup", "Get started"] : profileDone(profile) < 100 ? ["/profile", "Complete profile"] : ["/circles", "Browse Circles"];
  return (<div className="p4">
    <Hero title={<><span className="lt">Find your next</span> deal</>}>
      <p>Paid and barter campaigns from verified publishers.</p>
      {tabs}
    </Hero>
    {items.length > 0 && <div className="p4-counts" aria-label="Campaign counts">
      <span className="p4-count-chip live">{items.length} Live</span>
      <span className="p4-count-chip paid">{items.filter((i) => (i.raw.payType ?? "paid") !== "barter").length} Paid</span>
      <span className="p4-count-chip barter">{items.filter((i) => i.raw.payType === "barter").length} Barter</span>
    </div>}
    <div className="p4-search">
      <input className="input" aria-label="Keyword" placeholder="Title, area, agency or work" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
      {phone && <FilterButton active={active} onClick={() => sheet.current?.showModal()} />}
    </div>
    {phone && <FilterSheet sheet={sheet} shown={shown.length} {...filterProps} />}
    <div className="p4-layout">
      {!phone && <section className="p4-panel" aria-label="Filters">
        <div className="p4-section"><h2>Filters</h2><button type="button" className="btn btn-ghost" disabled={!active} onClick={() => setF({ ...none, q: f.q })}>Clear all</button></div>
        <FilterFields {...filterProps} />
      </section>}
      <div>
        {items.length > 0 && <p role="status" className="muted small">{shown.length} of {items.length} campaigns</p>}
        {active > 0 && <div className="row" aria-label="Active filters" style={{ flexWrap: "wrap" }}>
          {(Object.keys(none) as (keyof Filters)[]).filter((key) => key !== "q" && key !== "followers" && f[key] !== none[key]).map((key) => (
            <button key={key} type="button" className="chip sel" aria-label={`Clear ${LABELS[key]} filter`} onClick={() => setF({ ...f, [key]: none[key] })}>{LABELS[key][0]!.toUpperCase() + LABELS[key].slice(1)}: {key === "fits" ? "fits me" : String(f[key])} ×</button>
          ))}
          <button type="button" className="btn btn-ghost" onClick={() => setF({ ...none, q: f.q })}>Clear all</button>
        </div>}
        <div className="cc-grid two">{shown.map((i) => <CampaignCard key={i.card.id} c={i.card} />)}</div>
        {!items.length && <div className="p4-empty">
          <span className="p4-ill" aria-hidden><Icon name="search" /></span>
          <h2>No open campaigns yet</h2>
          <p>Check back soon.</p>
          <div><Link className="btn btn-primary" href={href}>{action}</Link></div>
        </div>}
        {items.length > 0 && !shown.length && <div className="p4-empty">
          <h2>No campaigns match</h2>
          <p>Try loosening one filter - most creators start by clearing the pay or deadline limit.</p>
          <div>
            {suggestions.map((s) => <button key={s.key} type="button" className="btn btn-outline" onClick={() => setF({ ...f, [s.key]: none[s.key] })}>Clear {LABELS[s.key]} ({s.count})</button>)}
            <button type="button" className="btn btn-primary" onClick={() => { setF(none); setSort(""); }}>Clear all filters</button>
          </div>
        </div>}
      </div>
    </div>
  </div>);
}
