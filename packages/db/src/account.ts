// Account deletion. The users row stays, without personal details, so that other people's records still add up.
import { and, eq, inArray, or, sql } from "drizzle-orm";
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
    await tx.delete(s.savedCampaigns).where(eq(s.savedCampaigns.userId, userId));
    await tx.delete(s.notifications).where(eq(s.notifications.userId, userId));
    await tx.delete(s.agencyMembers).where(eq(s.agencyMembers.userId, userId));
    await tx.delete(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
    await tx.delete(s.userContacts).where(eq(s.userContacts.userId, userId));
    // Applications point at the profile, so it is blanked rather than removed.
    await tx.update(s.creatorProfiles).set({ area: "Removed", niche: "Removed", followers: 0, instagram: "", bio: "", portfolio: "", reelPaise: null, storyPaise: null, postPaise: null }).where(eq(s.creatorProfiles.userId, userId));
    await tx.update(s.users).set({ name: "Deleted user", deletedAt: new Date() }).where(eq(s.users.id, userId));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "account.deleted", entityId: userId });

    // Removes the Supabase sign-in (email and password). The in-memory database has no auth schema.
    const found = (await tx.execute(sql`select to_regclass('auth.users') is not null as present`)) as unknown as { rows: { present: boolean }[] };
    if (found.rows[0]?.present) await tx.execute(sql`delete from auth.users where id = ${userId}`);
    return { ok: true };
  });
}
