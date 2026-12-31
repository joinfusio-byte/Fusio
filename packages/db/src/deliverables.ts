import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { dueOn, FILLED, notifyAgency, record, StatusError } from "./applications.ts";
import { agencyCan } from "./rules.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;

async function lock(tx: Db, applicationId: string) {
  const [app] = await tx.select().from(s.applications).where(eq(s.applications.id, applicationId)).for("update");
  if (!app) throw new StatusError("NOT_FOUND");
  return app;
}
async function requireManager(tx: Db, actorId: string, campaignId: string) {
  const [row] = await tx.select({ role: s.agencyMembers.role }).from(s.campaigns).innerJoin(s.agencyMembers, eq(s.agencyMembers.agencyId, s.campaigns.agencyId)).where(and(eq(s.campaigns.id, campaignId), eq(s.agencyMembers.userId, actorId)));
  const [prRun] = row ? [] : await tx.select({ prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  if (!row && prRun?.prOwnerId !== actorId) throw new StatusError("NOT_FOUND");
  if (!row) return; // The PR owner manages their own circle campaign.
  if (!agencyCan(row.role, "Approved")) throw new StatusError("INVALID_TRANSITION");
}

export async function submitContent(db: Db, actorId: string, applicationId: string, url: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    if (app.creatorId !== actorId) throw new StatusError("NOT_FOUND");
    if ((app.status !== "Selected" && app.status !== "Content Submitted") || !url.startsWith("https://")) throw new StatusError("INVALID_TRANSITION");
    await tx.insert(s.deliverables).values({ applicationId, url });
    if (app.status === "Selected") await record(tx, app, "Content Submitted", actorId);
    await notifyAgency(tx, app.campaignId, applicationId, "application.Content Submitted");
  });
}

export async function reviewContent(db: Db, actorId: string, deliverableId: string, verdict: "approved" | "changes_requested", note?: string) {
  await db.transaction(async (tx) => {
    const [item] = await tx.select().from(s.deliverables).where(eq(s.deliverables.id, deliverableId));
    if (!item) throw new StatusError("NOT_FOUND");
    const app = await lock(tx, item.applicationId);
    await requireManager(tx, actorId, app.campaignId);
    if (app.status !== "Content Submitted") throw new StatusError("INVALID_TRANSITION");
    // Only the newest link can be reviewed; earlier ones are history.
    const [latest] = await tx.select({ id: s.deliverables.id }).from(s.deliverables).where(eq(s.deliverables.applicationId, app.id)).orderBy(desc(s.deliverables.createdAt)).limit(1);
    if (latest!.id !== deliverableId || item.status !== "submitted") throw new StatusError("INVALID_TRANSITION");
    if (verdict === "changes_requested" && !note?.trim()) throw new StatusError("REASON_REQUIRED");
    await tx.update(s.deliverables).set({ status: verdict, note: note?.trim() || null }).where(eq(s.deliverables.id, deliverableId));
    await tx.insert(s.auditLogs).values({ actorId, action: `deliverable.${verdict}`, entityId: deliverableId });
    if (verdict === "approved") await record(tx, app, "Approved", actorId);
    else await tx.insert(s.notifications).values({ userId: app.creatorId, kind: "deliverable.changes_requested", entityId: app.id });
  });
}

/** The creator's link to the published post. Saving again replaces it, so a wrong link can be put right. */
export async function markLive(db: Db, actorId: string, applicationId: string, url: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    if (app.creatorId !== actorId) throw new StatusError("NOT_FOUND");
    if ((app.status !== "Approved" && app.status !== "Paid") || !url.startsWith("https://")) throw new StatusError("INVALID_TRANSITION");
    const [latest] = await tx.select().from(s.deliverables).where(eq(s.deliverables.applicationId, applicationId)).orderBy(desc(s.deliverables.createdAt)).limit(1);
    if (latest?.status !== "approved") throw new StatusError("INVALID_TRANSITION");
    if (latest.liveUrl === url) return;
    await tx.update(s.deliverables).set({ liveUrl: url, liveAt: new Date() }).where(eq(s.deliverables.id, latest.id));
    await tx.insert(s.auditLogs).values({ actorId, action: "deliverable.live", entityId: latest.id });
    await notifyAgency(tx, app.campaignId, applicationId, "deliverable.live");
  });
}

/** Step 6: the runner marks the work posted, with the live link when they have it. */
export async function markPosted(db: Db, actorId: string, applicationId: string, liveUrl?: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    await requireManager(tx, actorId, app.campaignId);
    if (app.status !== "Approved" && app.status !== "Paid") throw new StatusError("INVALID_TRANSITION");
    if (liveUrl && !liveUrl.startsWith("https://")) throw new StatusError("INVALID_TRANSITION");
    if (app.postedAt && !liveUrl) return;
    const [latest] = await tx.select().from(s.deliverables).where(eq(s.deliverables.applicationId, applicationId)).orderBy(desc(s.deliverables.createdAt)).limit(1);
    if (latest?.status !== "approved") throw new StatusError("INVALID_TRANSITION");
    if (liveUrl) await tx.update(s.deliverables).set({ liveUrl, liveAt: latest.liveAt ?? new Date() }).where(eq(s.deliverables.id, latest.id));
    await tx.update(s.applications).set({ postedAt: app.postedAt ?? new Date(), postedBy: actorId }).where(eq(s.applications.id, applicationId));
    await tx.insert(s.auditLogs).values({ actorId, action: "application.Posted", entityId: applicationId });
    await tx.insert(s.notifications).values({ userId: app.creatorId, kind: "application.Posted", entityId: applicationId });
  });
}

/** Step 7: the runner verifies the posted work. Posted must come first. */
export async function markVerified(db: Db, actorId: string, applicationId: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    await requireManager(tx, actorId, app.campaignId);
    if (app.verifiedAt) return;
    const [latest] = await tx.select({ liveUrl: s.deliverables.liveUrl }).from(s.deliverables).where(eq(s.deliverables.applicationId, applicationId)).orderBy(desc(s.deliverables.createdAt)).limit(1);
    if ((app.status !== "Approved" && app.status !== "Paid") || (!app.postedAt && !latest?.liveUrl)) throw new StatusError("INVALID_TRANSITION");
    await tx.update(s.applications).set({ postedAt: app.postedAt ?? new Date(), verifiedAt: new Date(), verifiedBy: actorId }).where(eq(s.applications.id, applicationId));
    await tx.insert(s.auditLogs).values({ actorId, action: "application.Verified", entityId: applicationId });
    await tx.insert(s.notifications).values({ userId: app.creatorId, kind: "application.Verified", entityId: applicationId });
  });
}

/** Records that the agency says it has paid. No money moves through Fusio. */
export async function markPaid(db: Db, actorId: string, applicationId: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    await requireManager(tx, actorId, app.campaignId);
    // Barter work ends at Approved.
    if (app.status !== "Approved" || app.quotePaise === 0) throw new StatusError("INVALID_TRANSITION");
    await tx.insert(s.payments).values({ applicationId, amountPaise: app.quotePaise, markedBy: actorId });
    await record(tx, app, "Paid", actorId);
  });
}

// These tables have no row rules, so each list filters by the signed-in user or their agency.
type Page = { cursor?: string; limit: number };
async function work(tx: Db, filter: ReturnType<typeof eq>, page: Page) {
  const found = await tx.select({ id: s.applications.id, status: s.applications.status, quotePaise: s.applications.quotePaise, termsAcceptedAt: s.applications.termsAcceptedAt, postedAt: s.applications.postedAt, verifiedAt: s.applications.verifiedAt, campaignTitle: s.campaigns.title, creatorName: s.users.name, payDays: s.campaigns.payWithinDays, postBy: s.campaigns.postBy })
    .from(s.applications)
    .innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .innerJoin(s.users, eq(s.users.id, s.applications.creatorId))
    .where(and(filter, inArray(s.applications.status, FILLED),
      page.cursor ? sql`(${s.applications.createdAt}, ${s.applications.id}) < (select "createdAt", id from applications where id = ${page.cursor})` : undefined))
    .orderBy(desc(s.applications.createdAt), desc(s.applications.id)).limit(page.limit + 1);
  const rows = found.slice(0, page.limit);
  const links = rows.length ? await tx.select().from(s.deliverables).where(inArray(s.deliverables.applicationId, rows.map((r) => r.id))).orderBy(desc(s.deliverables.createdAt)) : [];
  const approvals = rows.length ? await tx.select({ id: s.applicationStatusHistory.applicationId, at: s.applicationStatusHistory.createdAt }).from(s.applicationStatusHistory)
    .where(and(inArray(s.applicationStatusHistory.applicationId, rows.map((r) => r.id)), eq(s.applicationStatusHistory.toStatus, "Approved"))) : [];
  // Set only while cash is still owed on a campaign that promised a number of days.
  const payBy = (r: (typeof rows)[number]) => {
    const approved = approvals.find((a) => a.id === r.id);
    return r.status === "Approved" && r.quotePaise > 0 && r.payDays !== null && approved ? dueOn(approved.at, r.payDays) : null;
  };
  return { items: rows.map(({ payDays, ...r }) => ({ ...r, payBy: payBy({ ...r, payDays }), latest: links.find((l) => l.applicationId === r.id) ?? null })), nextCursor: found.length > page.limit ? rows[rows.length - 1]!.id : null };
}
export function myWork(db: Db, userId: string, page: Page = { limit: 50 }) {
  return db.transaction((tx) => work(tx, eq(s.applications.creatorId, userId), page));
}
export function agencyWork(db: Db, actorId: string, agencyId: string, page: Page = { limit: 50 }) {
  return db.transaction(async (tx) => {
    const [member] = await tx.select().from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, agencyId), eq(s.agencyMembers.userId, actorId)));
    if (!member) throw new StatusError("NOT_FOUND");
    return work(tx, eq(s.campaigns.agencyId, agencyId), page);
  });
}
