"use client";
import type { RefObject } from "react";
import { NumberField, Select } from "@fusio/ui";
import { toCard, type ApiCampaign, type Me } from "../../../lib/api";

export const toItem = (c: ApiCampaign) => ({ raw: c, card: toCard(c), city: c.city?.trim() || "Coimbatore" });
export type Item = ReturnType<typeof toItem>;

export const none = { q: "", area: "", city: "", category: "", pay: "", min: "", max: "", days: "", followers: "", fits: false };
export type Filters = typeof none;

const fitsCount = (c: ApiCampaign, n: number) => n >= (c.minFollowers ?? 0) && (!c.maxFollowers || n <= c.maxFollowers);

export function matches({ raw, card, city }: Item, f: Filters, followers?: number) {
  // Barter-only campaigns have no cash, so any pay limit leaves them out.
  const barterOnly = raw.payType === "barter";
  const count = f.followers ? Number(f.followers) : followers;
  return `${card.title} ${card.area} ${card.agency} ${card.work}`.toLowerCase().includes(f.q.trim().toLowerCase())
    && (!f.city || city === f.city)
    && (!f.area || raw.area.trim().toLowerCase() === f.area.toLowerCase())
    && (!f.category || card.category === f.category)
    && (!f.pay || (raw.payType ?? "paid") === f.pay)
    && (!f.min || (!barterOnly && raw.maxPaise >= Number(f.min) * 100))
    && (!f.max || (!barterOnly && raw.minPaise <= Number(f.max) * 100))
    && (!f.days || raw.deadline.slice(0, 10) <= new Date(Date.now() + Number(f.days) * 86_400_000).toISOString().slice(0, 10))
    && (!f.fits || count === undefined || fitsCount(raw, count));
}

/** A follower fit counts most, then niche, then area. */
function score(c: ApiCampaign, p?: Me["creatorProfile"]) {
  if (!p) return 0;
  return (fitsCount(c, p.followers) ? 4 : 0) + (c.category === p.niche ? 2 : 0) + (c.area.trim().toLowerCase() === p.area.trim().toLowerCase() ? 1 : 0);
}

/** "" is Recommended: featured first, then the best match. Equal matches stay in deadline order. */
export const order = (items: Item[], sort: string, p?: Me["creatorProfile"]) => [...items].sort((a, b) => sort === "pay" ? b.raw.maxPaise - a.raw.maxPaise
  : sort ? (sort === "late" ? -1 : 1) * a.raw.deadline.localeCompare(b.raw.deadline)
  : Number(!!b.raw.featured) - Number(!!a.raw.featured) || score(b.raw, p) - score(a.raw, p));

type Props = { items: Item[]; followers?: number; f: Filters; setF: (f: Filters) => void; sort: string; setSort: (v: string) => void };

export function FilterFields({ items, followers, f, setF, sort, setSort }: Props) {
  const select = (key: "city" | "category" | "pay", label: string, all: string, options: [string, string][]) => (
    <Select label={label} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} options={[["", all], ...options]} />
  );
  const amount = (key: "min" | "max" | "days" | "followers", label: string) => (
    <label>{label}<NumberField min={key === "days" ? 1 : 0} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} /></label>
  );
  const same = (values: string[]) => [...new Set(values)].sort().map((v): [string, string] => [v, v]);
  return (<div className="p4-fields">
    {select("city", "City", "All cities", same(items.map((i) => i.city)))}
    {select("category", "Category", "All categories", same(items.map((i) => i.card.category)))}
    {select("pay", "Compensation", "Paid, barter or both", [["paid", "Paid"], ["barter", "Barter"], ["mixed", "Paid + barter"]])}
    <div className="p4-two">{amount("min", "Pays at least ₹")}{amount("max", "Pays up to ₹")}</div>
    {amount("days", "Deadline within (days)")}
    {amount("followers", "My follower count")}
    <p className="muted small">Used only to check which campaigns your reach fits.{followers !== undefined && " Left empty, your profile count is used."}</p>
    <label className="check"><input type="checkbox" checked={f.fits} onChange={(e) => setF({ ...f, fits: e.target.checked })} />Only campaigns my follower count fits</label>
    <Select label="Sort by" value={sort} onChange={setSort} options={[["", "Recommended"], ["soon", "Closing soonest"], ["late", "Closing latest"], ["pay", "Highest pay"]]} />
    {f.min && f.max && Number(f.min) > Number(f.max) && <p role="alert" className="msg err">The lowest pay is more than the highest pay.</p>}
  </div>);
}

export function FilterButton({ active, onClick }: { active: number; onClick: () => void }) {
  return <button type="button" className="p4-filter" aria-haspopup="dialog" aria-label={active ? `Filters (${active})` : "Filters"} onClick={onClick}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h11m4 0h1M15 4v4M9 10v4M17 16v4" /></svg><span>Filters</span>{active > 0 && <b>{active}</b>}</button>;
}

/** The filters in a sheet that slides up from the bottom. */
export function FilterSheet({ sheet, shown, ...props }: Props & { sheet: RefObject<HTMLDialogElement | null>; shown: number }) {
  const { f, setF } = props;
  const active = activeCount(f);
  return (<>
      {/* A tap outside the content lands on the dialog itself and closes it. Esc also closes. */}
      <dialog ref={sheet} className="sheet" aria-labelledby="filters-title" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
        <div className="sheet-body">
          <div className="grab" aria-hidden="true" />
          <h2 id="filters-title">Filters</h2>
          <FilterFields {...props} />
          <div className="sheet-actions">
            <button type="button" className="btn btn-outline" disabled={!active} onClick={() => setF({ ...none, q: f.q })}>Clear all</button>
            <button type="button" className="btn btn-primary" onClick={() => sheet.current?.close()}>Show {shown} {shown === 1 ? "campaign" : "campaigns"}</button>
          </div>
        </div>
      </dialog>
  </>);
}

/** Search words stay on the page, so they are not counted on the Filters button. */
export const activeCount = (f: Filters) => (Object.keys(none) as (keyof Filters)[]).filter((key) => key !== "q" && key !== "followers" && f[key] !== none[key]).length;
