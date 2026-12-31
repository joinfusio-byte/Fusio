// Account deletion. The users row stays, without personal details, so that other people's records still add up.
import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { notifyAgency, record, StatusError } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;

export function deleteAccount(db: Db, userId: string) {
  return db.transaction(async (tx) => {
    const [owned] = await tx.select({ id: s.agencyMembers.agencyId }).from(s.agencyMembers)
      .where(and(eq(s.agencyMembers.userId, userId), eq(s.agencyMembers.role, "owner")));
    // An agency cannot be left without an owner.
    if (owned) throw new StatusError("AGENCY_OWNER");

    // Unfinished work ends and the agency is told. Approved and paid work stays on record.
    const mine = await tx.select({ id: s.applications.id, campaignId: s.applications.campaignId }).from(s.applications).where(eq(s.applications.creatorId, userId));
    for (const { id, campaignId } of mine) {
      // Same lock order as status changes: campaign, then application.
      await tx.select({ id: s.campaigns.id }).from(s.campaigns).where(eq(s.campaigns.id, campaignId)).for("update");
      const [current] = await tx.select().from(s.applications).where(eq(s.applications.id, id)).for("update");
      const to = current!.status === "Applied" || current!.status === "Shortlisted" ? "Withdrawn" as const
        : current!.status === "Selected" || current!.status === "Content Submitted" ? "Cancelled" as const : null;
      if (!to) continue;
      await record(tx, current!, to, userId, "Account deleted");
      await notifyAgency(tx, campaignId, id, "application.Withdrawn");
    }
    const ids = mine.map((a) => a.id);
    if (ids.length) await tx.delete(s.deliverables).where(inArray(s.deliverables.applicationId, ids));
    await tx.update(s.applications).set({ message: null, availableOn: null }).where(eq(s.applications.creatorId, userId));

    await tx.update(s.communityPosts).set({ body: "Deleted", pinned: false, removedAt: new Date() }).where(eq(s.communityPosts.authorId, userId));
    await tx.update(s.communityComments).set({ body: "Deleted", accepted: false }).where(eq(s.communityComments.authorId, userId));
    // Ratings stay; anything written by or about this person is cleared.
    await tx.update(s.reviews).set({ comment: "" }).where(or(eq(s.reviews.authorId, userId), eq(s.reviews.creatorId, userId)));
    await tx.delete(s.postVotes).where(eq(s.postVotes.userId, userId));
    await tx.delete(s.userBlocks).where(or(eq(s.userBlocks.blockerId, userId), eq(s.userBlocks.blockedId, userId)));
    await tx.delete(s.campaignMembers).where(eq(s.campaignMembers.userId, userId));
    await tx.delete(s.circleMembers).where(eq(s.circleMembers.userId, userId));
    await tx.delete(s.savedCampaigns).where(eq(s.savedCampaigns.userId, userId));
    await tx.delete(s.pushSubscriptions).where(eq(s.pushSubscriptions.userId, userId));
    await tx.delete(s.notifications).where(eq(s.notifications.userId, userId));
    await tx.delete(s.agencyMembers).where(eq(s.agencyMembers.userId, userId));
    await tx.delete(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
    await tx.delete(s.userContacts).where(eq(s.userContacts.userId, userId));
    await tx.delete(s.invoices).where(eq(s.invoices.creatorId, userId));
    await tx.delete(s.instagramLinks).where(eq(s.instagramLinks.userId, userId));
    // Applications point at the profile, so it is blanked rather than removed.
    await tx.update(s.creatorProfiles).set({ area: "Removed", niche: "Removed", followers: 0, instagram: "", igRequested: null, igVerified: null, igFollowers: null, igCheckedAt: null, bio: "", portfolio: "", languages: "", photoAt: null, avgViews: null, engagementRate: null, reelPaise: null, storyPaise: null, postPaise: null, kitCode: null, igSyncedAt: null }).where(eq(s.creatorProfiles.userId, userId));
    await tx.delete(s.prRows).where(eq(s.prRows.creatorId, userId));
    // Approved-PR records: payment details and the request go; own circle
    // campaigns close so nobody applies to a deleted PR.
    await tx.delete(s.prConsents).where(eq(s.prConsents.creatorId, userId));
    await tx.delete(s.prShortlistRows).where(eq(s.prShortlistRows.creatorId, userId));
    const ownLists = await tx.select({ id: s.prShortlists.id }).from(s.prShortlists).where(eq(s.prShortlists.prUserId, userId));
    if (ownLists.length) {
      await tx.delete(s.prConsents).where(inArray(s.prConsents.shortlistId, ownLists.map((l) => l.id)));
      await tx.delete(s.prShortlistRows).where(inArray(s.prShortlistRows.shortlistId, ownLists.map((l) => l.id)));
      await tx.delete(s.prShortlists).where(eq(s.prShortlists.prUserId, userId));
    }
    await tx.delete(s.prProfiles).where(eq(s.prProfiles.userId, userId));
    await tx.update(s.campaigns).set({ status: "closed" }).where(and(eq(s.campaigns.prOwnerId, userId), inArray(s.campaigns.status, ["published", "paused"])));
    await tx.update(s.prAssignments).set({ removedAt: new Date() }).where(and(eq(s.prAssignments.userId, userId), isNull(s.prAssignments.removedAt)));
    await tx.update(s.users).set({ name: "Deleted user", deletedAt: new Date() }).where(eq(s.users.id, userId));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "account.deleted", entityId: userId });

    // Removes the Supabase sign-in (email and password). The in-memory database has no auth schema.
    const found = (await tx.execute(sql`select to_regclass('auth.users') is not null as present`)) as unknown as { rows: { present: boolean }[] };
    if (found.rows[0]?.present) await tx.execute(sql`delete from auth.users where id = ${userId}`);
    return { ok: true };
  });
}

/** The owner closes the agency: live campaigns close, open work ends, members are removed. The agency name stays on old records. */
export function closeAgency(db: Db, userId: string, agencyId: string) {
  return db.transaction(async (tx) => {
    const [me] = await tx.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, agencyId), eq(s.agencyMembers.userId, userId)));
    if (!me) throw new StatusError("NOT_FOUND");
    if (me.role !== "owner") throw new StatusError("FORBIDDEN");
    // Lock every campaign before any application, so no status changes underneath.
    const campaigns = await tx.select().from(s.campaigns).where(eq(s.campaigns.agencyId, agencyId)).for("update");
    const ids = campaigns.map((c) => c.id);
    const applications = await tx.select().from(s.applications).where(inArray(s.applications.campaignId, ids)).for("update");
    // Approved cash work is still owed to the creator. Barter work ends at Approved.
    if (applications.some((a) => a.status === "Approved" && a.quotePaise > 0)) throw new StatusError("AGENCY_UNPAID");
    for (const application of applications) {
      const to = application.status === "Applied" || application.status === "Shortlisted" ? "Rejected" as const
        : application.status === "Selected" || application.status === "Content Submitted" ? "Cancelled" as const : null;
      if (to) await record(tx, application, to, userId, "Agency closed");
    }
    await tx.update(s.campaigns).set({ status: "closed" }).where(and(eq(s.campaigns.agencyId, agencyId), inArray(s.campaigns.status, ["published", "paused"])));
    await tx.update(s.agencies).set({ about: "", website: "", logoAt: null }).where(eq(s.agencies.id, agencyId));
    await tx.delete(s.prRows).where(inArray(s.prRows.campaignId, ids));
    await tx.delete(s.prAssignments).where(inArray(s.prAssignments.campaignId, ids));
    await tx.delete(s.agencyContacts).where(eq(s.agencyContacts.agencyId, agencyId));
    await tx.update(s.campaigns).set({ coverAt: null }).where(eq(s.campaigns.agencyId, agencyId));
    await tx.delete(s.agencyMembers).where(eq(s.agencyMembers.agencyId, agencyId));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "agency.closed", entityId: agencyId });
    // Stored files the caller should delete.
    const removedKeys = [...campaigns.filter((c) => c.coverAt).map((c) => `campaigns/${c.id}.jpg`), `agencies/${agencyId}.jpg`];
    return { ok: true, removedKeys };
  });
}

/** A copy of what this person gave us or wrote. Other people's details are left out. */
export async function exportAccount(db: Db, userId: string) {
  const applications = await db.select().from(s.applications).where(eq(s.applications.creatorId, userId));
  const ids = applications.map((a) => a.id);
  const reviews = await db.select().from(s.reviews).where(or(eq(s.reviews.authorId, userId), eq(s.reviews.creatorId, userId)));
  return {
    exportedAt: new Date().toISOString(),
    account: await db.select().from(s.users).where(eq(s.users.id, userId)),
    contact: await db.select().from(s.userContacts).where(eq(s.userContacts.userId, userId)),
    creatorProfile: await db.select().from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId)),
    agencies: await db.select({ name: s.agencies.name, role: s.agencyMembers.role }).from(s.agencyMembers).innerJoin(s.agencies, eq(s.agencies.id, s.agencyMembers.agencyId)).where(eq(s.agencyMembers.userId, userId)),
    applications,
    // Without the access token.
    instagramConnection: await db.select({ username: s.instagramLinks.username, instagramId: s.instagramLinks.igId, connectedAt: s.instagramLinks.connectedAt }).from(s.instagramLinks).where(eq(s.instagramLinks.userId, userId)),
    invoices: await db.select().from(s.invoices).where(eq(s.invoices.creatorId, userId)),
    deliverables: await db.select().from(s.deliverables).where(inArray(s.deliverables.applicationId, ids)),
    payments: await db.select({ applicationId: s.payments.applicationId, amountPaise: s.payments.amountPaise, paidAt: s.payments.paidAt }).from(s.payments).where(inArray(s.payments.applicationId, ids)),
    posts: await db.select().from(s.communityPosts).where(eq(s.communityPosts.authorId, userId)),
    replies: await db.select().from(s.communityComments).where(eq(s.communityComments.authorId, userId)),
    reviewsWritten: reviews.filter((r) => r.authorId === userId),
    // As on screen: a review of you shows only after you have sent yours, and not once removed.
    reviewsAboutYou: reviews.filter((r) => r.creatorId === userId && r.byAgency && !r.removedAt && reviews.some((m) => m.applicationId === r.applicationId && !m.byAgency))
      .map(({ applicationId, rating, comment, createdAt }) => ({ applicationId, rating, comment, createdAt })),
    circles: await db.select({ name: s.circles.name, joinedAt: s.circleMembers.joinedAt }).from(s.circleMembers).innerJoin(s.circles, eq(s.circles.id, s.circleMembers.circleId)).where(eq(s.circleMembers.userId, userId)),
    savedCampaigns: await db.select().from(s.savedCampaigns).where(eq(s.savedCampaigns.userId, userId)),
    prProfile: await db.select().from(s.prProfiles).where(eq(s.prProfiles.userId, userId)),
    prShortlists: await db.select().from(s.prShortlists).where(eq(s.prShortlists.prUserId, userId)),
    prConsents: await db.select().from(s.prConsents).where(eq(s.prConsents.creatorId, userId)),
  };
}
