import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { isPr, StatusError } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
type Type = (typeof s.postType.enumValues)[number];

/** Who may take part in circles and campaign rooms. Pending or rejected organisations
 * browse only; a legacy invite-only PR account is excluded. An approved PR is a
 * creator on the same login, so they are eligible like any creator. */
export async function circleAccess(db: Db, userId: string): Promise<"admin" | "eligible" | "browse" | "pr"> {
  const [admin] = await db.select().from(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
  if (admin) return "admin";
  const [creator] = await db.select({ userId: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
  if (creator) return "eligible";
  if (await isPr(db, userId)) return "pr";
  const [org] = await db.select({ approvalStatus: s.agencies.approvalStatus }).from(s.agencyMembers)
    .innerJoin(s.agencies, eq(s.agencies.id, s.agencyMembers.agencyId)).where(eq(s.agencyMembers.userId, userId)).limit(1);
  return org?.approvalStatus === "approved" ? "eligible" : "browse";
}
export async function requireCircleAccess(db: Db, userId: string) {
  const access = await circleAccess(db, userId);
  if (access === "pr") throw new StatusError("CIRCLES_NOT_FOR_PR");
  if (access === "browse") throw new StatusError("APPROVAL_PENDING");
  return access;
}

async function roleIn(db: Db, userId: string, campaignId: string) {
  if ((await circleAccess(db, userId)) === "pr") return "visitor";
  const [prRun] = await db.select({ prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  if (prRun?.prOwnerId === userId) return "agency";
  const [agency] = await db.select({ role: s.agencyMembers.role }).from(s.campaigns).innerJoin(s.agencyMembers, eq(s.agencyMembers.agencyId, s.campaigns.agencyId)).where(and(eq(s.campaigns.id, campaignId), eq(s.agencyMembers.userId, userId)));
  if (agency) return agency.role === "viewer" ? "reader" : "agency";
  const [selected] = await db.select().from(s.applications).where(and(eq(s.applications.campaignId, campaignId), eq(s.applications.creatorId, userId), inArray(s.applications.status, ["Selected", "Content Submitted", "Approved", "Paid"])));
  if (selected) return "selected";
  const [joined] = await db.select().from(s.campaignMembers).where(and(eq(s.campaignMembers.campaignId, campaignId), eq(s.campaignMembers.userId, userId)));
  return joined ? "member" : "visitor";
}
const canRead = (role: string, type: Type) => role !== "visitor" && (type !== "selected" || role !== "member");
const clean = (text: string) => {
  const body = text.trim();
  if (!body || body.length > 1000) throw new StatusError("INVALID_TRANSITION");
  return body;
};
async function staffOf(db: Db, campaignId: string) {
  const members = await db.select({ id: s.agencyMembers.userId }).from(s.agencyMembers)
    .innerJoin(s.campaigns, eq(s.campaigns.agencyId, s.agencyMembers.agencyId)).where(eq(s.campaigns.id, campaignId));
  const [prRun] = await db.select({ prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  return new Set([...members.map((m) => m.id), ...(prRun?.prOwnerId ? [prRun.prOwnerId] : [])]);
}
/** Where a post lives: one campaign or one circle. */
type Place = { campaignId: string | null; circleId: string | null };
/** In a circle, a Fusio admin moderates and takes the place of the agency. A removed circle has no members. */
export async function circleRole(db: Db, userId: string, circleId: string) {
  const [circle] = await db.select({ removedAt: s.circles.removedAt }).from(s.circles).where(eq(s.circles.id, circleId));
  if (!circle || circle.removedAt) return "visitor";
  const access = await circleAccess(db, userId);
  if (access === "admin") return "agency";
  if (access !== "eligible") return "visitor";
  const [joined] = await db.select().from(s.circleMembers).where(and(eq(s.circleMembers.circleId, circleId), eq(s.circleMembers.userId, userId)));
  return joined ? "member" : "visitor";
}
const roleAt = (db: Db, userId: string, place: Place) => (place.circleId ? circleRole(db, userId, place.circleId) : roleIn(db, userId, place.campaignId!));
async function staffAt(db: Db, place: Place) {
  if (!place.circleId) return staffOf(db, place.campaignId!);
  return new Set((await db.select({ id: s.platformAdmins.userId }).from(s.platformAdmins)).map((a) => a.id));
}
/** Whose posts this user must not see here. Agency staff see everything, and their posts are never hidden. */
async function hiddenFrom(db: Db, userId: string, place: Place) {
  const staff = await staffAt(db, place);
  if (staff.has(userId)) return new Set<string>();
  const rows = await db.select().from(s.userBlocks).where(or(eq(s.userBlocks.blockerId, userId), eq(s.userBlocks.blockedId, userId)));
  return new Set(rows.map((r) => (r.blockerId === userId ? r.blockedId : r.blockerId)).filter((id) => !staff.has(id)));
}
async function readablePost(db: Db, userId: string, postId: string) {
  const [post] = await db.select().from(s.communityPosts).where(eq(s.communityPosts.id, postId));
  const role = post ? await roleAt(db, userId, post) : "visitor";
  if (!post || post.removedAt || !canRead(role, post.type) || (await hiddenFrom(db, userId, post)).has(post.authorId)) throw new StatusError("NOT_FOUND");
  return { role, post };
}

/** A campaign an admin took down keeps its posts to read and report, but takes nothing new. */
async function requireNotRemoved(db: Db, campaignId: string) {
  const [campaign] = await db.select({ removedAt: s.campaigns.removedAt }).from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  if (campaign?.removedAt) throw new StatusError("CAMPAIGN_CLOSED");
}

export async function join(db: Db, userId: string, campaignId: string) {
  await requireCircleAccess(db, userId);
  const [campaign] = await db.select().from(s.campaigns).where(and(eq(s.campaigns.id, campaignId), eq(s.campaigns.status, "published")));
  if (!campaign) throw new StatusError("NOT_FOUND");
  // A PR circle campaign's room is for its circle members and the PR owner.
  if (campaign.prOwnerId && campaign.prOwnerId !== userId) {
    const [member] = await db.select({ circleId: s.campaignCircles.circleId }).from(s.campaignCircles)
      .innerJoin(s.circleMembers, and(eq(s.circleMembers.circleId, s.campaignCircles.circleId), eq(s.circleMembers.userId, userId)))
      .where(eq(s.campaignCircles.campaignId, campaignId)).limit(1);
    if (!member) throw new StatusError("NOT_FOUND");
  }
  await db.insert(s.campaignMembers).values({ campaignId, userId }).onConflictDoNothing();
}
export async function listPosts(db: Db, userId: string, campaignId: string, type: Type) {
  if (!canRead(await roleIn(db, userId, campaignId), type)) throw new StatusError("NOT_FOUND");
  return db.select().from(s.communityPosts).where(and(eq(s.communityPosts.campaignId, campaignId), eq(s.communityPosts.type, type), isNull(s.communityPosts.removedAt))).limit(50);
}
export async function addPost(db: Db, userId: string, campaignId: string, type: Type, text: string) {
  await requireCircleAccess(db, userId);
  const role = await roleIn(db, userId, campaignId);
  if (!canRead(role, type)) throw new StatusError("NOT_FOUND");
  await requireNotRemoved(db, campaignId);
  if (role === "reader" || (type === "announcement" && role !== "agency")) throw new StatusError("INVALID_TRANSITION");
  const [post] = await db.insert(s.communityPosts).values({ campaignId, authorId: userId, type, body: clean(text) }).returning();
  if (type === "announcement") {
    // Everyone who joined or was selected, once each.
    const joined = await db.select({ id: s.campaignMembers.userId }).from(s.campaignMembers).where(eq(s.campaignMembers.campaignId, campaignId));
    const selected = await db.select({ id: s.applications.creatorId }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, ["Selected", "Content Submitted", "Approved", "Paid"])));
    const to = [...new Set([...joined, ...selected].map((r) => r.id))].filter((id) => id !== userId);
    if (to.length) await db.insert(s.notifications).values(to.map((id) => ({ userId: id, kind: "community.announcement", entityId: post!.id })));
  }
  return post!;
}
export async function addComment(db: Db, userId: string, postId: string, text: string) {
  await requireCircleAccess(db, userId);
  const { role, post } = await readablePost(db, userId, postId);
  if (role === "reader") throw new StatusError("INVALID_TRANSITION");
  if (post.campaignId) await requireNotRemoved(db, post.campaignId);
  await db.insert(s.communityComments).values({ postId, authorId: userId, body: clean(text) });
  // Circle posts send no notifications.
  if (post.campaignId && post.authorId !== userId) await db.insert(s.notifications).values({ userId: post.authorId, kind: "community.reply", entityId: postId });
}
export async function addCirclePost(db: Db, userId: string, circleId: string, type: Type, text: string) {
  await requireCircleAccess(db, userId);
  const role = await circleRole(db, userId, circleId);
  if (role === "visitor") throw new StatusError("NOT_FOUND");
  if (type === "selected" || (type === "announcement" && role !== "agency")) throw new StatusError("INVALID_TRANSITION");
  await db.insert(s.communityPosts).values({ circleId, authorId: userId, type, body: clean(text) });
}
export async function report(db: Db, userId: string, postId: string, reason: string) {
  await readablePost(db, userId, postId);
  await db.insert(s.reports).values({ reporterId: userId, postId, reason: clean(reason) }).onConflictDoNothing();
}

export async function reportComment(db: Db, userId: string, commentId: string, reason: string) {
  await readableComment(db, userId, commentId);
  await db.insert(s.reports).values({ reporterId: userId, commentId, reason: clean(reason) }).onConflictDoNothing();
}
/** The agency removes a reply in its own community. The row is kept. */
export async function removeComment(db: Db, userId: string, commentId: string) {
  if ((await readableComment(db, userId, commentId)).role !== "agency") throw new StatusError("FORBIDDEN");
  await db.update(s.communityComments).set({ removedAt: new Date(), accepted: false }).where(eq(s.communityComments.id, commentId));
}

/** Everything one screen needs. Visitors get their role and no posts. */
export async function room(db: Db, userId: string, campaignId: string) {
  const [campaign] = await db.select({ title: s.campaigns.title, status: s.campaigns.status, agencyName: s.agencies.name }).from(s.campaigns)
    .leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId)).where(eq(s.campaigns.id, campaignId));
  const role = campaign ? await roleIn(db, userId, campaignId) : "visitor";
  if (!campaign || (campaign.status === "draft" && role !== "agency" && role !== "reader")) throw new StatusError("NOT_FOUND");
  return { ...campaign, role, posts: await postsIn(db, userId, { campaignId, circleId: null }, role) };
}

/** The posts and replies this user may see in one place. */
export async function postsIn(db: Db, userId: string, place: Place, role: string) {
  const rows = await db.select({ id: s.communityPosts.id, type: s.communityPosts.type, body: s.communityPosts.body, pinned: s.communityPosts.pinned, author: s.users.name, authorId: s.communityPosts.authorId })
    .from(s.communityPosts).innerJoin(s.users, eq(s.users.id, s.communityPosts.authorId))
    .where(and(place.circleId ? eq(s.communityPosts.circleId, place.circleId) : eq(s.communityPosts.campaignId, place.campaignId!), isNull(s.communityPosts.removedAt)))
    .orderBy(desc(s.communityPosts.pinned), desc(s.communityPosts.createdAt)).limit(100);
  const hidden = await hiddenFrom(db, userId, place);
  const visible = rows.filter((p) => canRead(role, p.type) && !hidden.has(p.authorId));
  const ids = visible.map((p) => p.id);
  const replies = ids.length ? await db.select({ id: s.communityComments.id, postId: s.communityComments.postId, body: s.communityComments.body, accepted: s.communityComments.accepted, author: s.users.name, authorId: s.communityComments.authorId })
    .from(s.communityComments).innerJoin(s.users, eq(s.users.id, s.communityComments.authorId))
    .where(and(inArray(s.communityComments.postId, ids), isNull(s.communityComments.removedAt))).orderBy(desc(s.communityComments.accepted), asc(s.communityComments.createdAt)) : [];
  const votes = ids.length ? await db.select().from(s.postVotes).where(inArray(s.postVotes.postId, ids)) : [];
  // Agency staff neither block nor get blocked; they remove posts instead.
  const staff = await staffAt(db, place);
  const blockable = (authorId: string) => authorId !== userId && !staff.has(userId) && !staff.has(authorId);
  // Author ids stay on the server.
  return visible.map(({ authorId, ...p }) => {
    const mine = votes.filter((v) => v.postId === p.id);
    return {
      ...p, blockable: blockable(authorId),
      score: mine.reduce((sum, v) => sum + v.value, 0), myVote: mine.find((v) => v.userId === userId)?.value ?? 0,
      replies: replies.filter((r) => r.postId === p.id && !hidden.has(r.authorId)).map((r) => ({ id: r.id, body: r.body, author: r.author, accepted: r.accepted, blockable: blockable(r.authorId) })),
    };
  });
}

/** One vote each on questions. 0 takes it back. */
export async function vote(db: Db, userId: string, postId: string, value: -1 | 0 | 1) {
  await requireCircleAccess(db, userId);
  const { role, post } = await readablePost(db, userId, postId);
  if (role === "reader" || post.type !== "question") throw new StatusError("INVALID_TRANSITION");
  if (value === 0) await db.delete(s.postVotes).where(and(eq(s.postVotes.postId, postId), eq(s.postVotes.userId, userId)));
  else await db.insert(s.postVotes).values({ postId, userId, value }).onConflictDoUpdate({ target: [s.postVotes.postId, s.postVotes.userId], set: { value } });
}

async function readableComment(db: Db, userId: string, commentId: string) {
  const [comment] = await db.select().from(s.communityComments).where(eq(s.communityComments.id, commentId));
  if (!comment || comment.removedAt) throw new StatusError("NOT_FOUND");
  const found = await readablePost(db, userId, comment.postId);
  if ((await hiddenFrom(db, userId, found.post)).has(comment.authorId)) throw new StatusError("NOT_FOUND");
  return { ...found, comment };
}

/** The agency marks one reply to a question as accepted, or clears it. */
export async function acceptAnswer(db: Db, userId: string, commentId: string, accepted: boolean) {
  const { role, post, comment } = await readableComment(db, userId, commentId);
  if (role !== "agency") throw new StatusError("FORBIDDEN");
  if (post.type !== "question") throw new StatusError("INVALID_TRANSITION");
  await db.transaction(async (tx) => {
    // The lock stops two people accepting different replies at once.
    await tx.select({ id: s.communityPosts.id }).from(s.communityPosts).where(eq(s.communityPosts.id, post.id)).for("update");
    if (accepted) await tx.update(s.communityComments).set({ accepted: false }).where(eq(s.communityComments.postId, post.id));
    await tx.update(s.communityComments).set({ accepted }).where(eq(s.communityComments.id, comment.id));
  });
}

async function block(db: Db, userId: string, place: Place, targetId: string) {
  const staff = await staffAt(db, place);
  if (staff.has(userId) || staff.has(targetId) || targetId === userId) throw new StatusError("FORBIDDEN");
  await db.insert(s.userBlocks).values({ blockerId: userId, blockedId: targetId }).onConflictDoNothing();
}
/** Blocking starts from something the person wrote, so user ids are never sent to the screen. */
export async function blockPostAuthor(db: Db, userId: string, postId: string) {
  const { post } = await readablePost(db, userId, postId);
  await block(db, userId, post, post.authorId);
}
export async function blockCommentAuthor(db: Db, userId: string, commentId: string) {
  const { post, comment } = await readableComment(db, userId, commentId);
  await block(db, userId, post, comment.authorId);
}
export async function myBlocks(db: Db, userId: string) {
  const items = await db.select({ id: s.userBlocks.blockedId, name: s.users.name }).from(s.userBlocks)
    .innerJoin(s.users, eq(s.users.id, s.userBlocks.blockedId)).where(eq(s.userBlocks.blockerId, userId)).orderBy(asc(s.users.name)).limit(100);
  return { items };
}
export async function unblock(db: Db, userId: string, blockedId: string) {
  await db.delete(s.userBlocks).where(and(eq(s.userBlocks.blockerId, userId), eq(s.userBlocks.blockedId, blockedId)));
}

/** Campaigns the user joined or was selected for. */
export async function myCommunities(db: Db, userId: string) {
  const joined = db.select({ id: s.campaignMembers.campaignId }).from(s.campaignMembers).where(eq(s.campaignMembers.userId, userId));
  const selected = db.select({ id: s.applications.campaignId }).from(s.applications).where(and(eq(s.applications.creatorId, userId), inArray(s.applications.status, ["Selected", "Content Submitted", "Approved", "Paid"])));
  const items = await db.select({ id: s.campaigns.id, title: s.campaigns.title, agencyName: s.agencies.name }).from(s.campaigns)
    .leftJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId)).where(or(inArray(s.campaigns.id, joined), inArray(s.campaigns.id, selected))).limit(50);
  return { items };
}
/** Pin or remove. Removal keeps the row. */
export async function moderate(db: Db, userId: string, postId: string, change: { pinned?: boolean; removed?: boolean }) {
  if ((await readablePost(db, userId, postId)).role !== "agency") throw new StatusError("FORBIDDEN");
  await db.update(s.communityPosts).set({ pinned: change.pinned, removedAt: change.removed ? new Date() : undefined }).where(eq(s.communityPosts.id, postId));
}
