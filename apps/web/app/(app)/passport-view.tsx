"use client";
import { Stat } from "@fusio/ui";
// Screens that use this view still rely on these styles.
import "../../features/profile/profile.css";

export type Summary = { completed: number; onTime: number; onTimeOf: number; rating: number | null; ratings: number; cities: string[] };
export type Stamp = { applicationId: string; brand: string; city: string; deliverable: string; barter: boolean; paidOnTime: boolean | null; rating: number | null; liveUrl: string | null; finishedOn: string | null };

const day = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const percent = (s: { onTime: number; onTimeOf: number }) => `${Math.round((s.onTime / s.onTimeOf) * 100)}%`;
/** One line for tight places such as a shortlist row. */
export const shortSummary = (s: { completed: number; onTime: number; onTimeOf: number; rating?: number | null }) =>
  !s.completed ? "No completed work on Fusio yet" : [`${s.completed} completed on Fusio`, s.onTimeOf ? `paid on time ${percent(s)}` : "", s.rating ? `rated ${s.rating} out of 5` : ""].filter(Boolean).join(" · ");

export function Figures({ summary: s }: { summary: Summary }) {
  const figures: [string, string | null, string?][] = [
    ["Completed", s.completed ? String(s.completed) : null],
    ["Paid on time", s.onTimeOf ? percent(s) : null, s.onTimeOf ? `${s.onTime} of ${s.onTimeOf}` : undefined],
    ["Rating", s.rating === null ? null : `${s.rating} out of 5`, s.ratings ? `from ${s.ratings}` : undefined],
    ["Cities", s.cities.length ? s.cities.join(", ") : null],
  ];
  return <div className="stats">{figures.map(([label, value, note]) => <Stat key={label} label={label} value={value ?? "No data yet"} note={note} />)}</div>;
}

export function Stamps({ stamps }: { stamps: Stamp[] }) {
  if (!stamps.length) return <p className="muted small">No stamps yet. A stamp appears when paid work is marked paid, or barter work is approved.</p>;
  return <ul className="grid" aria-label="Stamps">{stamps.map((t) => (
    <li key={t.applicationId} className="card col tight">
      <b>{t.brand}</b>
      <span>{[t.city || "City not given", t.finishedOn && day(t.finishedOn)].filter(Boolean).join(" · ")}</span>
      {t.deliverable && <span>{t.deliverable}</span>}
      <span>{[t.barter ? "Barter" : t.paidOnTime === null ? "No payment date set" : t.paidOnTime ? "Paid on time" : "Paid late", t.rating === null ? "" : `Rated ${t.rating} out of 5`].filter(Boolean).join(" · ")}</span>
      {t.liveUrl && <a className="link" href={t.liveUrl} target="_blank" rel="noreferrer">See the live post</a>}
    </li>))}</ul>;
}

/** Says where the figures come from. */
export const PassportSource = () => <p className="muted small">Built from work done through Fusio. It cannot be typed in or edited. Payment dates are as marked by the brand.</p>;
