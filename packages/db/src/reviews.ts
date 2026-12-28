// Reviews: one from each side, after the work is paid.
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
    const [campaign] = await tx.select({ agencyId: s.campaigns.agencyId }).from(s.campaigns).where(eq(s.campaigns.id, application.campaignId));
    const byAgency = application.creatorId !== actorId;
    if (byAgency) {
      const [member] = await tx.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign!.agencyId), eq(s.agencyMembers.userId, actorId)));
      if (!member) throw new StatusError("NOT_FOUND");
      if (member.role === "viewer") throw new StatusError("FORBIDDEN");
    }
    if (application.status !== "Paid") throw new StatusError("INVALID_TRANSITION");
    const [earlier] = await tx.select({ rating: s.reviews.rating }).from(s.reviews).where(and(eq(s.reviews.applicationId, applicationId), eq(s.reviews.byAgency, byAgency)));
    if (earlier) throw new StatusError("ALREADY_REVIEWED");
    await tx.insert(s.reviews).values({ applicationId, byAgency, agencyId: campaign!.agencyId, creatorId: application.creatorId, authorId: actorId, rating, comment });
    await tx.insert(s.auditLogs).values({ actorId, action: "review.created", entityId: applicationId });
    return { ok: true };
  });
}
