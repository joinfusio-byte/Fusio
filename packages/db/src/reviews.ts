// Reviews: one from each side, after the work is paid, or approved if it was barter.
import { and, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { StatusError } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;

export function addReview(db: Db, actorId: string, applicationId: string, rating: number, comment = "") {
  return db.transaction(async (tx) => {
    // The lock stops the same side reviewing twice at once.
    const [application] = await tx.select().from(s.applications).where(eq(s.applications.id, applicationId)).for("update");
    if (!application) throw new StatusError("NOT_FOUND");
    const [campaign] = await tx.select({ agencyId: s.campaigns.agencyId, prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, application.campaignId));
    const byAgency = application.creatorId !== actorId;
    if (byAgency) {
      const [member] = campaign!.agencyId ? await tx.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign!.agencyId), eq(s.agencyMembers.userId, actorId))) : [];
      if (!member && campaign!.prOwnerId !== actorId) throw new StatusError("NOT_FOUND");
      if (member?.role === "viewer") throw new StatusError("FORBIDDEN");
    }
    const finished = application.status === "Paid" || (application.status === "Approved" && application.quotePaise === 0);
    if (!finished) throw new StatusError("INVALID_TRANSITION");
    const [earlier] = await tx.select({ rating: s.reviews.rating }).from(s.reviews).where(and(eq(s.reviews.applicationId, applicationId), eq(s.reviews.byAgency, byAgency)));
    if (earlier) throw new StatusError("ALREADY_REVIEWED");
    await tx.insert(s.reviews).values({ applicationId, byAgency, agencyId: campaign!.agencyId, creatorId: application.creatorId, authorId: actorId, rating, comment });
    await tx.insert(s.auditLogs).values({ actorId, action: "review.created", entityId: applicationId });
    return { ok: true };
  });
}

/** Only the side that was reviewed can report it, and only once it can see it. */
export async function reportReview(db: Db, actorId: string, applicationId: string, reason: string) {
  const [application] = await db.select().from(s.applications).where(eq(s.applications.id, applicationId));
  if (!application) throw new StatusError("NOT_FOUND");
  const isCreator = application.creatorId === actorId;
  if (!isCreator) {
    const [member] = await db.select({ role: s.agencyMembers.role }).from(s.agencyMembers)
      .innerJoin(s.campaigns, eq(s.campaigns.agencyId, s.agencyMembers.agencyId))
      .where(and(eq(s.campaigns.id, application.campaignId), eq(s.agencyMembers.userId, actorId)));
    const [prRun] = member ? [] : await db.select({ prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, application.campaignId));
    if (!member && prRun?.prOwnerId !== actorId) throw new StatusError("NOT_FOUND");
    if (member?.role === "viewer") throw new StatusError("FORBIDDEN");
  }
  const rows = await db.select().from(s.reviews).where(eq(s.reviews.applicationId, applicationId));
  const theirs = rows.find((r) => r.byAgency === isCreator && !r.removedAt);
  if (!theirs || !rows.some((r) => r.byAgency !== isCreator)) throw new StatusError("NOT_FOUND");
  await db.insert(s.reports).values({ reporterId: actorId, reviewApplicationId: applicationId, reviewByAgency: theirs.byAgency, reason }).onConflictDoNothing();
}
