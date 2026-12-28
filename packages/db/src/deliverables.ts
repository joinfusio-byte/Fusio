import { and, eq, ne } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { record, StatusError } from "./applications.ts";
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
  if (!row) throw new StatusError("NOT_FOUND");
  if (!agencyCan(row.role, "Approved")) throw new StatusError("INVALID_TRANSITION");
}

export async function submitContent(db: Db, actorId: string, applicationId: string, url: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    if (app.creatorId !== actorId) throw new StatusError("NOT_FOUND");
    if ((app.status !== "Selected" && app.status !== "Content Submitted") || !url.startsWith("https://")) throw new StatusError("INVALID_TRANSITION");
    await tx.insert(s.deliverables).values({ applicationId, url });
    if (app.status === "Selected") await record(tx, app, "Content Submitted", actorId);
  });
}

export async function reviewContent(db: Db, actorId: string, deliverableId: string, verdict: "approved" | "changes_requested") {
  await db.transaction(async (tx) => {
    const [item] = await tx.select().from(s.deliverables).where(eq(s.deliverables.id, deliverableId));
    if (!item) throw new StatusError("NOT_FOUND");
    const app = await lock(tx, item.applicationId);
    await requireManager(tx, actorId, app.campaignId);
    if (app.status !== "Content Submitted") throw new StatusError("INVALID_TRANSITION");
    await tx.update(s.deliverables).set({ status: verdict }).where(eq(s.deliverables.id, deliverableId));
    await tx.insert(s.auditLogs).values({ actorId, action: `deliverable.${verdict}`, entityId: deliverableId });
    const open = await tx.select().from(s.deliverables).where(and(eq(s.deliverables.applicationId, app.id), ne(s.deliverables.status, "approved")));
    if (!open.length) await record(tx, app, "Approved", actorId);
  });
}

/** Records that the agency says it has paid. No money moves through Fusio. */
export async function markPaid(db: Db, actorId: string, applicationId: string) {
  await db.transaction(async (tx) => {
    const app = await lock(tx, applicationId);
    await requireManager(tx, actorId, app.campaignId);
    if (app.status !== "Approved") throw new StatusError("INVALID_TRANSITION");
    await tx.insert(s.payments).values({ applicationId, amountPaise: app.quotePaise, markedBy: actorId });
    await record(tx, app, "Paid", actorId);
  });
}
