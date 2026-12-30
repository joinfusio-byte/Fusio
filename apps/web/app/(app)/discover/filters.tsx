"use client";
import type { RefObject } from "react";
import { NumberField, Select } from "@fusio/ui";
import { toCard, type ApiCampaign } from "../../../lib/api";

export const toItem = (c: ApiCampaign) => ({ raw: c, card: toCard(c), city: c.city?.trim() || "Coimbatore" });
export type Item = ReturnType<typeof toItem>;

export const none = { q: "", area: "", city: "", category: "", pay: "", min: "", max: "", days: "", followers: "", fits: false };
export type Filters = typeof none;

export function matches({ raw, card, city }: Item, f: Filters, followers?: number) {
  // Barter-only campaigns have no cash, so any pay limit leaves them out.
  const barterOnly = raw.payType === "barter";
  return `${card.title} ${card.area} ${card.agency} ${card.work}`.toLowerCase().includes(f.q.trim().toLowerCase())
    && (!f.city || city === f.city)
    && (!f.area || raw.area.trim().toLowerCase() === f.area.toLowerCase())
    && (!f.category || card.category === f.category)
    && (!f.pay || (f.pay === "cash" ? !barterOnly : barterOnly || raw.payType === "mixed"))
    && (!f.min || (!barterOnly && raw.maxPaise >= Number(f.min) * 100))
    && (!f.max || (!barterOnly && raw.minPaise <= Number(f.max) * 100))
    && (!f.days || raw.deadline.slice(0, 10) <= new Date(Date.now() + Number(f.days) * 86_400_000).toISOString().slice(0, 10))
    && (!f.followers || (Number(f.followers) >= (raw.minFollowers ?? 0) && (!raw.maxFollowers || Number(f.followers) <= raw.maxFollowers)))
    && (!f.fits || followers === undefined || (followers >= (raw.minFollowers ?? 0) && (!raw.maxFollowers || followers <= raw.maxFollowers)));
}

type Props = { items: Item[]; followers?: number; f: Filters; setF: (f: Filters) => void; sort: string; setSort: (v: string) => void; sorts?: [string, string][] };

export function FilterFields({ items, followers, f, setF, sort, setSort, sorts = [] }: Props) {
  const select = (key: "area" | "city" | "category" | "pay" | "days", label: string, options: [string, string][]) => (
    <Select label={label} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} options={[["", "All"], ...options]} />
  );
  const amount = (key: "min" | "max" | "followers", label: string) => (
    <label>{label}<NumberField min={0} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} /></label>
  );
  const same = (values: string[]) => [...new Set(values)].sort().map((v): [string, string] => [v, v]);
  return (<>
    <div className="grid g3">
      {select("city", "City", same(items.map((i) => i.city)))}
      {select("area", "Area", same([...items.map((i) => i.raw.area.trim()), ...(f.area ? [f.area] : [])]))}
      {select("category", "Category", same(items.map((i) => i.card.category)))}
      {select("pay", "Compensation", [["cash", "Includes cash"], ["barter", "Includes barter or product"]])}
      {amount("min", "Pays at least (₹)")}
      {amount("max", "Pays up to (₹)")}
      {select("days", "Closes within", [["3", "3 days"], ["7", "7 days"], ["14", "14 days"]])}
      {amount("followers", "Your follower count")}
      <Select label="Sort by" value={sort} onChange={setSort} options={[...sorts, ["soon", "Closing soonest"], ["late", "Closing latest"], ["pay", "Highest pay"]]} />
    </div>
    <p className="muted small">Pay limits are in rupees and leave out barter-only campaigns.</p>
    {f.min && f.max && Number(f.min) > Number(f.max) && <p role="alert" className="msg err">The lowest pay is more than the highest pay.</p>}
    {followers !== undefined && <label className="check"><input type="checkbox" checked={f.fits} onChange={(e) => setF({ ...f, fits: e.target.checked })} />Only campaigns my follower count fits</label>}
  </>);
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
            <button type="button" className="btn btn-outline" disabled={!active} onClick={() => setF({ ...none, q: f.q })}>Clear filters</button>
            <button type="button" className="btn btn-primary" onClick={() => sheet.current?.close()}>Show {shown} {shown === 1 ? "campaign" : "campaigns"}</button>
          </div>
        </div>
      </dialog>
  </>);
}

/** Search words stay on the page, so they are not counted on the Filters button. */
export const activeCount = (f: Filters) => (Object.keys(none) as (keyof Filters)[]).filter((key) => key !== "q" && f[key] !== none[key]).length;
