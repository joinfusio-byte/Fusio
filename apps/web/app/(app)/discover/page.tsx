"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EmptyState, NumberField, Select } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { api, toCard, useLoad, type ApiCampaign, type Me, apiAll } from "../../../lib/api";
import { Pending } from "../load";

const load = async () => {
  const [list, me] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me>("creator", "/me").catch(() => null)]);
  return { items: list.items.map((c) => ({ raw: c, card: toCard(c), city: c.city?.trim() || "Coimbatore" })), followers: me?.creatorProfile?.followers };
};
type Item = Awaited<ReturnType<typeof load>>["items"][number];

const none = { q: "", city: "", category: "", pay: "", min: "", max: "", days: "", followers: "", fits: false };
type Filters = typeof none;
const LABELS: Record<keyof Filters, string> = { q: "search words", city: "city", category: "category", pay: "compensation", min: "lowest pay", max: "highest pay", days: "deadline", followers: "follower count", fits: "follower fit" };

// Phones get the filters in a bottom sheet (same width as the bottom menu in kit.css).
const PHONE = "(max-width:767px)";
const watchPhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const isPhone = () => window.matchMedia(PHONE).matches;

function matches({ raw, card, city }: Item, f: Filters, followers?: number) {
  // Barter-only campaigns have no cash, so any pay limit leaves them out.
  const barterOnly = raw.payType === "barter";
  return `${card.title} ${card.area} ${card.agency} ${card.work}`.toLowerCase().includes(f.q.trim().toLowerCase())
    && (!f.city || city === f.city)
    && (!f.category || card.category === f.category)
    && (!f.pay || (f.pay === "cash" ? !barterOnly : barterOnly || raw.payType === "mixed"))
    && (!f.min || (!barterOnly && raw.maxPaise >= Number(f.min) * 100))
    && (!f.max || (!barterOnly && raw.minPaise <= Number(f.max) * 100))
    && (!f.days || raw.deadline.slice(0, 10) <= new Date(Date.now() + Number(f.days) * 86_400_000).toISOString().slice(0, 10))
    && (!f.followers || (Number(f.followers) >= (raw.minFollowers ?? 0) && (!raw.maxFollowers || Number(f.followers) <= raw.maxFollowers)))
    && (!f.fits || followers === undefined || (followers >= (raw.minFollowers ?? 0) && (!raw.maxFollowers || followers <= raw.maxFollowers)));
}

export default function Discover() {
  const [f, setF] = useState(none);
  useEffect(() => { const q = new URLSearchParams(location.search).get("q"); if (q) setF((old) => ({ ...old, q })); }, []);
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
  const select = (key: "city" | "category" | "pay" | "days", label: string, options: [string, string][]) => (
    <Select label={label} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} options={[["", "All"], ...options]} />
  );
  const amount = (key: "min" | "max" | "followers", label: string) => (
    <label>{label}<NumberField min={0} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} /></label>
  );
  const same = (values: string[]) => [...new Set(values)].sort().map((v): [string, string] => [v, v]);
  // Search words stay on the page, so they are not counted on the Filters button.
  const active = (Object.keys(none) as (keyof Filters)[]).filter((key) => key !== "q" && f[key] !== none[key]).length;
  const keyword = <input className="input" aria-label="Keyword" placeholder="Title, area, agency or work" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />;
  const fields = (<>
    <div className="grid g3">
      {select("city", "City", same(items.map((i) => i.city)))}
      {select("category", "Category", same(items.map((i) => i.card.category)))}
      {select("pay", "Compensation", [["cash", "Includes cash"], ["barter", "Includes barter or product"]])}
      {amount("min", "Pays at least (₹)")}
      {amount("max", "Pays up to (₹)")}
      {select("days", "Closes within", [["3", "3 days"], ["7", "7 days"], ["14", "14 days"]])}
      {amount("followers", "Your follower count")}
      <Select label="Sort by" value={sort} onChange={setSort} options={[["soon", "Closing soonest"], ["late", "Closing latest"], ["pay", "Highest pay"]]} />
    </div>
    <p className="muted small">Pay limits are in rupees and leave out barter-only campaigns.</p>
    {f.min && f.max && Number(f.min) > Number(f.max) && <p role="alert" className="msg err">The lowest pay is more than the highest pay.</p>}
    {followers !== undefined && <label className="check"><input type="checkbox" checked={f.fits} onChange={(e) => setF({ ...f, fits: e.target.checked })} />Only campaigns my follower count fits</label>}
  </>);
  return (<>
    <h1>Discover</h1>
    <Link className="btn btn-outline" href="/saved">Saved campaigns</Link>
    {phone ? (<>
      {keyword}
      <button type="button" className="btn btn-outline" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>{active ? `Filters (${active})` : "Filters"}</button>
      {/* A tap outside the content lands on the dialog itself and closes it. Esc also closes. */}
      <dialog ref={sheet} className="sheet" aria-labelledby="filters-title" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="sheet-body">
          <div className="grab" aria-hidden="true" />
          <h2 id="filters-title">Filters</h2>
          {fields}
          <div className="sheet-actions">
            <button type="button" className="btn btn-outline" disabled={!active} onClick={() => setF({ ...none, q: f.q })}>Clear filters</button>
            <button type="button" className="btn btn-primary" onClick={() => sheet.current?.close()}>Show {shown.length} {shown.length === 1 ? "campaign" : "campaigns"}</button>
          </div>
        </div>
      </dialog>
    </>) : (
      <section className="card col" aria-label="Filters">{keyword}{fields}</section>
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
