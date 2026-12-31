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
  // Quick chips only for categories with live campaigns behind them; a chip
  // with zero real campaigns never shows. Same filter state as the panel.
  const categories = [...new Map(items.map((i) => [i.card.category.toLowerCase(), i.card.category] as const)).values()].sort();
  const paidCount = items.filter((i) => (i.raw.payType ?? "paid") !== "barter").length;
  const barterCount = items.filter((i) => i.raw.payType === "barter").length;
  // Category, pay and deadline already show as pressed quick chips, so the
  // removable row below carries only the filters the chips cannot show.
  const chipKeys = new Set<keyof Filters>(["q", "followers", "category", "pay", "days"]);
  const removable = (Object.keys(none) as (keyof Filters)[]).filter((key) => !chipKeys.has(key) && f[key] !== none[key]);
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
    <Hero title="Discover">
      <p>Every open campaign, searchable. Pay, deliverables and deadline on every card — barter is labelled barter.</p>
      {tabs}
    </Hero>
    {items.length > 0 && <div className="p4-counts" aria-label="Campaign counts">
      <span className="p4-count-chip live">{items.length} Live</span>
      {paidCount > 0 && <span className="p4-count-chip paid">{paidCount} Paid</span>}
      {barterCount > 0 && <span className="p4-count-chip barter">{barterCount} Barter</span>}
    </div>}
    {items.length > 0 && <div className="p4-quick" role="group" aria-label="Quick filters">
      <button type="button" className="chip" aria-pressed={!f.category} onClick={() => setF({ ...f, category: "" })}>All</button>
      {categories.map((c) => <button key={c} type="button" className="chip" aria-pressed={f.category === c} onClick={() => setF({ ...f, category: f.category === c ? "" : c })}>{c}</button>)}
      {paidCount > 0 && barterCount > 0 && <button type="button" className="chip" aria-pressed={f.pay === "paid"} onClick={() => setF({ ...f, pay: f.pay === "paid" ? "" : "paid" })}>Paid only</button>}
      <button type="button" className="chip" aria-pressed={f.days === "7"} onClick={() => setF({ ...f, days: f.days === "7" ? "" : "7" })}>Closing soon</button>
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
        {removable.length > 0 && <div className="row" aria-label="Active filters" style={{ flexWrap: "wrap" }}>
          {removable.map((key) => (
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
