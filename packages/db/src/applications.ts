import { and, count, eq, inArray, isNull } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { agencyCan, canMove, type Status } from "./rules.ts";
import * as s from "./schema.ts";

export class StatusError extends Error {
  code: | "NOT_FOUND" | "INVALID_TRANSITION" | "REASON_REQUIRED" | "NO_SPOTS"
    | "FORBIDDEN" | "TERMS_REQUIRED" | "NO_VERIFIED_CREATOR" | "INVITE_INVALID" | "ALREADY_IN_AGENCY" | "ROLE_TAKEN" | "AGENCY_UNPAID" | "PROFILE_REQUIRED" | "AGENCY_NOT_VERIFIED" | "INCOMPLETE_CAMPAIGN" | "CAMPAIGN_CLOSED" | "APPLICATION_ALREADY_EXISTS" | "REAPPLY_NOT_ALLOWED" | "DEADLINE_PASSED" | "DATE_IN_PAST" | "INVALID_PAY_RANGE" | "BARTER_DETAILS" | "QUOTE_REQUIRED" | "AGENCY_OWNER" | "NOT_ELIGIBLE" | "ALREADY_REVIEWED" | "UNKNOWN_CATEGORY" | "UNKNOWN_CITY" | "PLACES_FULL" | "CIRCLE_EXISTS" | "PR_ACCOUNT" | "PR_OWN_ACCOUNT" | "DUPLICATE_ROW" | "NOTHING_TO_SEND" | "PR_OFF" | "PRICE_CHANGED" | "ROW_LOCKED" | "GSTIN_REQUIRED" | "INSTAGRAM_TAKEN" | "INSTAGRAM_NOT_VERIFIED" | "PR_ACCESS_ENDED" | "APPROVAL_PENDING" | "CIRCLES_NOT_FOR_PR" | "PR_NOT_APPROVED" | "CIRCLE_REQUIRED" | "SHORTLIST_AGENCY_REQUIRED";
  constructor(code: StatusError["code"]) {
    super(code);
    this.code = code;
  }
}

/** The calendar day in India. */
export const todayIn = (now = new Date()) => new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
/** The last day a payment is on time: the approval day in India plus the campaign's payment days. */
export const dueOn = (approvedAt: Date, days: number) => todayIn(new Date(approvedAt.getTime() + days * 86_400_000));

export const FILLED: Status[] = ["Selected", "Content Submitted", "Approved", "Paid"];

/** Instagram counts as verified when the checked handle is still the profile handle (official sync sets both). */
export async function instagramVerified(db: PgDatabase<PgQueryResultHKT>, creatorId: string) {
  const [profile] = await db.select({ instagram: s.creatorProfiles.instagram, igVerified: s.creatorProfiles.igVerified }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, creatorId));
  return !!profile?.instagram && profile.igVerified === profile.instagram;
}

/** Legacy agency-invited PR only (pr_assignments). An approved PR is a creator on the
 * same login (pr_profiles, pr-role.ts) and is not this. */
export async function isPr(db: PgDatabase<PgQueryResultHKT>, userId: string) {
  const [row] = await db.select({ id: s.prAssignments.id }).from(s.prAssignments).where(and(eq(s.prAssignments.userId, userId), isNull(s.prAssignments.removedAt))).limit(1);
  return !!row;
}

/** actorId must come from the verified login, never from the request body. Needs the service connection. */
export async function changeStatus(db: PgDatabase<PgQueryResultHKT>, actorId: string, applicationId: string, to: Status, reason?: string) {
  await db.transaction(async (tx) => {
    const [found] = await tx.select().from(s.applications).where(eq(s.applications.id, applicationId));
    if (!found) throw new StatusError("NOT_FOUND");
    // Locking the campaign makes two selections for the last spot run one after the other.
    const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, found.campaignId)).for("update");
    const [current] = await tx.select().from(s.applications).where(eq(s.applications.id, applicationId)).for("update");
    const [member] = campaign!.agencyId ? await tx.select().from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign!.agencyId), eq(s.agencyMembers.userId, actorId))) : [];
    // An approved PR runs their own circle campaign with owner rights.
    const runner = member ?? (campaign!.prOwnerId === actorId ? { role: "owner" as const } : undefined);
    const isCreator = current!.creatorId === actorId;
    // Strangers get the same answer as a missing record.
    if (!isCreator && !runner) throw new StatusError("NOT_FOUND");
    const from = current!.status;
    const allowed = (isCreator && canMove(from, to, "creator")) || (!!runner && canMove(from, to, "agency") && agencyCan(runner.role, to));
    // These three happen only through deliverables.ts, together with their records.
    if (!allowed || ["Content Submitted", "Approved", "Paid"].includes(to)) throw new StatusError("INVALID_TRANSITION");
    if (to === "Cancelled" && !reason?.trim()) throw new StatusError("REASON_REQUIRED");
    let fillsLastSpot = false;
    if (to === "Selected") {
      // Decision D4: no selection, terms or money promise until Instagram is verified.
      if (!(await instagramVerified(tx, current!.creatorId))) throw new StatusError("INSTAGRAM_NOT_VERIFIED");
      const [filled] = await tx.select({ n: count() }).from(s.applications).where(and(eq(s.applications.campaignId, campaign!.id), inArray(s.applications.status, FILLED)));
      if (filled!.n >= campaign!.spots) throw new StatusError("NO_SPOTS");
      fillsLastSpot = filled!.n + 1 >= campaign!.spots;
    }
    await record(tx, current!, to, actorId, reason);
    if (to === "Withdrawn") await notifyAgency(tx, campaign!.id, applicationId, "application.Withdrawn");
    // No waiting list: everyone still waiting is closed and told.
    if (fillsLastSpot) {
      const waiting = await tx.select().from(s.applications).where(and(eq(s.applications.campaignId, campaign!.id), inArray(s.applications.status, ["Applied", "Shortlisted"]))).for("update");
      for (const app of waiting) await record(tx, app, "Closed", actorId);
    }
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

/** Tells everyone who runs the campaign and can act on applications. Viewers are left out.
 * A PR-run circle campaign tells its PR owner instead (never the actor themselves). */
export async function notifyAgency(tx: Tx, campaignId: string, applicationId: string, kind: string, excludeUserId?: string) {
  const [campaign] = await tx.select({ agencyId: s.campaigns.agencyId, prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  const members = campaign?.agencyId ? await tx.select({ userId: s.agencyMembers.userId }).from(s.agencyMembers)
    .where(and(eq(s.agencyMembers.agencyId, campaign.agencyId), inArray(s.agencyMembers.role, ["owner", "admin", "member"])))
    : campaign?.prOwnerId ? [{ userId: campaign.prOwnerId }] : [];
  const told = members.filter((m) => m.userId !== excludeUserId);
  if (told.length) await tx.insert(s.notifications).values(told.map((m) => ({ userId: m.userId, kind, entityId: applicationId })));
}
