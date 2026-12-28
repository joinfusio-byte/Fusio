import { and, count, eq, inArray } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { agencyCan, canMove, type Status } from "./rules.ts";
import * as s from "./schema.ts";

export class StatusError extends Error {
  code: | "NOT_FOUND" | "INVALID_TRANSITION" | "REASON_REQUIRED" | "NO_SPOTS"
    | "FORBIDDEN" | "PROFILE_REQUIRED" | "CAMPAIGN_CLOSED" | "APPLICATION_ALREADY_EXISTS" | "REAPPLY_NOT_ALLOWED" | "DEADLINE_PASSED" | "INVALID_PAY_RANGE";
  constructor(code: StatusError["code"]) {
    super(code);
    this.code = code;
  }
}

export const FILLED: Status[] = ["Selected", "Content Submitted", "Approved", "Paid"];

/** actorId must come from the verified login, never from the request body. Needs the service connection. */
export async function changeStatus(db: PgDatabase<PgQueryResultHKT>, actorId: string, applicationId: string, to: Status, reason?: string) {
  await db.transaction(async (tx) => {
    const [found] = await tx.select().from(s.applications).where(eq(s.applications.id, applicationId));
    if (!found) throw new StatusError("NOT_FOUND");
    // Locking the campaign makes two selections for the last spot run one after the other.
    const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, found.campaignId)).for("update");
    const [current] = await tx.select().from(s.applications).where(eq(s.applications.id, applicationId)).for("update");
    const [member] = await tx.select().from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign!.agencyId), eq(s.agencyMembers.userId, actorId)));
    const isCreator = current!.creatorId === actorId;
    // Strangers get the same answer as a missing record.
    if (!isCreator && !member) throw new StatusError("NOT_FOUND");
    const from = current!.status;
    const allowed = (isCreator && canMove(from, to, "creator")) || (!!member && canMove(from, to, "agency") && agencyCan(member.role, to));
    // These three happen only through deliverables.ts, together with their records.
    if (!allowed || ["Content Submitted", "Approved", "Paid"].includes(to)) throw new StatusError("INVALID_TRANSITION");
    if (to === "Cancelled" && !reason?.trim()) throw new StatusError("REASON_REQUIRED");
    if (to === "Selected") {
      const [filled] = await tx.select({ n: count() }).from(s.applications).where(and(eq(s.applications.campaignId, campaign!.id), inArray(s.applications.status, FILLED)));
      if (filled!.n >= campaign!.spots) throw new StatusError("NO_SPOTS");
    }
    await record(tx, current!, to, actorId, reason);
  });
}

type Tx = PgDatabase<PgQueryResultHKT>;
/** Saves a status change with its history, audit entry and notification. */
export async function record(tx: Tx, app: typeof s.applications.$inferSelect, to: Status, actorId: string, reason?: string) {
  await tx.update(s.applications).set({ status: to }).where(eq(s.applications.id, app.id));
  await tx.insert(s.applicationStatusHistory).values({ applicationId: app.id, fromStatus: app.status, toStatus: to, actorId, reason: reason?.trim() || null });
  await tx.insert(s.auditLogs).values({ actorId, action: `application.${to}`, entityId: app.id });
  if (app.creatorId !== actorId) await tx.insert(s.notifications).values({ userId: app.creatorId, kind: `application.${to}`, entityId: app.id });
}
