// Work Passport. Stamps are read from existing records only, so nobody can type or edit them.
import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { dueOn, todayIn } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
/**
 * Who may see the brand's rating. "creator": only after the creator sent their own review, as everywhere else.
 * "agency": verified agencies, who already see the average. "none": the PR, who sees no ratings.
 */
export type Ratings = "creator" | "agency" | "none";
export type Stamp = { applicationId: string; brand: string; city: string; deliverable: string; barter: boolean; paidOnTime: boolean | null; rating: number | null; liveUrl: string | null; finishedOn: string | null };
/** A figure with no data is null, never zero or 100%. */
export type Summary = { completed: number; onTime: number; onTimeOf: number; rating: number | null; ratings: number; cities: string[] };

export function summarise(stamps: Stamp[]): Summary {
  const timed = stamps.filter((t) => t.paidOnTime !== null);
  const rated = stamps.flatMap((t) => (t.rating === null ? [] : [t.rating]));
  return {
    completed: stamps.length,
    onTime: timed.filter((t) => t.paidOnTime).length,
    onTimeOf: timed.length,
    rating: rated.length ? Math.round((rated.reduce((a, b) => a + b, 0) / rated.length) * 10) / 10 : null,
    ratings: rated.length,
    cities: [...new Set(stamps.map((t) => t.city).filter(Boolean))].sort(),
  };
}

/** One stamp per finished campaign: paid work at Paid, barter work at Approved. Newest first. */
export async function stampsFor(db: Db, creatorIds: string[], ratings: Ratings) {
  const byCreator = new Map<string, Stamp[]>(creatorIds.map((id) => [id, []]));
  if (!creatorIds.length) return byCreator;
  const found = await db.select({ id: s.applications.id, creatorId: s.applications.creatorId, quotePaise: s.applications.quotePaise, brand: s.agencies.name, city: s.campaigns.city, deliverable: s.campaigns.deliverables, payDays: s.campaigns.payWithinDays, removedAt: s.campaigns.removedAt })
    .from(s.applications)
    .innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .innerJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
    .where(and(inArray(s.applications.creatorId, creatorIds), or(eq(s.applications.status, "Paid"), and(eq(s.applications.status, "Approved"), eq(s.applications.quotePaise, 0)))));
  if (!found.length) return byCreator;
  const ids = found.map((a) => a.id);
  const approvals = await db.select({ id: s.applicationStatusHistory.applicationId, at: s.applicationStatusHistory.createdAt }).from(s.applicationStatusHistory)
    .where(and(inArray(s.applicationStatusHistory.applicationId, ids), eq(s.applicationStatusHistory.toStatus, "Approved")));
  const paid = await db.select({ id: s.payments.applicationId, at: s.payments.paidAt }).from(s.payments).where(inArray(s.payments.applicationId, ids));
  const links = await db.select({ id: s.deliverables.applicationId, url: s.deliverables.liveUrl }).from(s.deliverables)
    .where(and(inArray(s.deliverables.applicationId, ids), eq(s.deliverables.status, "approved"), sql`${s.deliverables.liveUrl} is not null`)).orderBy(desc(s.deliverables.createdAt));
  const reviews = ratings === "none" ? [] : await db.select({ id: s.reviews.applicationId, byAgency: s.reviews.byAgency, rating: s.reviews.rating, removedAt: s.reviews.removedAt }).from(s.reviews).where(inArray(s.reviews.applicationId, ids));
  for (const a of found) {
    const approved = approvals.find((h) => h.id === a.id)?.at;
    const paidAt = paid.find((p) => p.id === a.id)?.at;
    const barter = a.quotePaise === 0;
    // A review an admin removed still counts as written.
    const unlocked = ratings === "agency" || reviews.some((r) => r.id === a.id && !r.byAgency);
    const finished = barter ? approved : paidAt;
    byCreator.get(a.creatorId)!.push({
      applicationId: a.id, brand: a.brand, city: a.city,
      // A campaign an admin took down keeps its stamp, without its text.
      deliverable: a.removedAt ? "" : a.deliverable,
      barter,
      paidOnTime: !barter && a.payDays !== null && approved && paidAt ? todayIn(paidAt) <= dueOn(approved, a.payDays) : null,
      rating: unlocked ? reviews.find((r) => r.id === a.id && r.byAgency && !r.removedAt)?.rating ?? null : null,
      liveUrl: links.find((l) => l.id === a.id)?.url ?? null,
      finishedOn: finished ? todayIn(finished) : null,
    });
  }
  for (const list of byCreator.values()) list.sort((x, y) => (y.finishedOn ?? "").localeCompare(x.finishedOn ?? ""));
  return byCreator;
}

export async function passport(db: Db, creatorId: string, ratings: Ratings) {
  const stamps = (await stampsFor(db, [creatorId], ratings)).get(creatorId)!;
  return { summary: summarise(stamps), stamps };
}
