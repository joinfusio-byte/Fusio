// Small pieces shared by the campaign page and the apply sheet, so both show the same words.
import { inr, toCard, type ApiCampaign } from "../../../../lib/api";

/** Takes a yyyy-mm-dd day. The default is the long form, like "Saturday, 9 January 2027". */
export const date = (d: string, options: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
  new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", options);

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
export const spotsText = (left?: number) => (left === undefined ? "" : left === 0 ? "No spots left" : `${left} ${left === 1 ? "spot" : "spots"} left`);

export function summary(c: ApiCampaign) {
  const card = toCard(c);
  const barterOnly = c.payType === "barter";
  const range = c.minPaise !== c.maxPaise;
  return {
    card, barterOnly, range,
    barter: c.barter?.trim() || "See the campaign details",
    pay: range ? `${inr(c.minPaise)}-${inr(c.maxPaise)}` : inr(c.maxPaise),
    payDays: c.payWithinDays,
    spotsLeft: card.spotsLeft,
    spots: card.spotsLeft === undefined ? String(c.spots) : `${card.spotsLeft} left`,
  };
}

export function Badge({ kind = "paid" }: { kind?: ApiCampaign["payType"] }) {
  return <span className="cd-badge ink">{kind === "barter" ? "Barter" : kind === "mixed" ? "Paid + barter" : "Paid"}</span>;
}

export function Tick({ badge }: { badge?: boolean }) {
  return <span className={badge ? "cd-tick" : "cd-check"} aria-hidden><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg></span>;
}

export function Verified({ label }: { label: string }) {
  return <span className="cd-verified"><Tick />{label}</span>;
}
