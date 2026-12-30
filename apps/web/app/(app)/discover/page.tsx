"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EmptyState } from "@fusio/ui";
import { FilterFields, FilterSheet, activeCount, matches, none, toItem, type Filters } from "./filters";
import { CampaignCard } from "../../card";
import { api, useLoad, type ApiCampaign, type Me, apiAll } from "../../../lib/api";
import { Pending } from "../load";

const load = async () => {
  const [list, me] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me>("creator", "/me").catch(() => null)]);
  return { items: list.items.map(toItem), followers: me?.creatorProfile?.followers };
};

const LABELS: Record<keyof Filters, string> = { q: "search words", city: "city", area: "area", category: "category", pay: "compensation", min: "lowest pay", max: "highest pay", days: "deadline", followers: "follower count", fits: "follower fit" };

// Phones get the filters in a bottom sheet (same width as the bottom menu in kit.css).
const PHONE = "(max-width:767px)";
const watchPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const isPhone = () => window.matchMedia(PHONE).matches;

export default function Discover() {
  const [f, setF] = useState(none);
  useEffect(() => { const p = new URLSearchParams(location.search); const q = p.get("q") ?? "", area = p.get("area") ?? ""; if (q || area) setF((old) => ({ ...old, q, area })); }, []);
  const [sort, setSort] = useState("soon");
  const phone = useSyncExternalStore(watchPhone, isPhone, () => false);
  const sheet = useRef<HTMLDialogElement>(null);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { items, followers } = data;
  const shown = items.filter((i) => matches(i, f, followers)).sort((a, b) => sort === "pay" ? b.raw.maxPaise - a.raw.maxPaise
    : (sort === "late" ? -1 : 1) * a.raw.deadline.localeCompare(b.raw.deadline));
  // For an empty result: how many would show if one filter were cleared.
  const suggestions = shown.length ? [] : (Object.keys(none) as (keyof Filters)[]).filter((key) => f[key] !== none[key])
    .map((key) => ({ key, count: items.filter((i) => matches(i, { ...f, [key]: none[key] }, followers)).length })).filter((s) => s.count);
  const active = activeCount(f);
  const keyword = <input className="input" aria-label="Keyword" placeholder="Title, area, agency or work" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />;
  const filterProps = { items, followers, f, setF, sort, setSort };
  return (<>
    <h1>Discover</h1>
    <Link className="btn btn-outline" href="/saved">Saved campaigns</Link>
    {phone ? (<>
      {keyword}
      <button type="button" className="btn btn-outline" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>{active ? `Filters (${active})` : "Filters"}</button>
      <FilterSheet sheet={sheet} shown={shown.length} {...filterProps} />
    </>) : (
      <section className="card col" aria-label="Filters">{keyword}<FilterFields {...filterProps} /></section>
    )}
    <p role="status" className="muted small">{shown.length} of {items.length} campaigns</p>
    <div className="grid g3">{shown.map((i) => <CampaignCard key={i.card.id} c={i.card} />)}</div>
    {!shown.length && <EmptyState title="No campaigns match">
      <div className="col">
        {suggestions.map((s) => <button key={s.key} type="button" className="btn btn-outline" onClick={() => setF({ ...f, [s.key]: none[s.key] })}>Clear {LABELS[s.key]} ({s.count})</button>)}
        <button type="button" className="btn btn-primary" onClick={() => setF(none)}>Clear all filters</button>
      </div>
    </EmptyState>}
  </>);
}
