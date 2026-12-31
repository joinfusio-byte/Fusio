// Legacy agency-invited PR sheet (pr_assignments/pr_rows), kept working for existing
// invites. The approved-PR role for creators is pr-role.ts. actorId is the verified login.
import { createHash, randomBytes } from "node:crypto";
import { and, asc, count, eq, inArray, isNull, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { FILLED, instagramVerified, record, StatusError, todayIn } from "./applications.ts";
import { type Ratings, stampsFor, summarise } from "./passport.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
export type PrAs = "pr" | "owner" | "admin" | "member" | "viewer";
type Details = { name?: string; link?: string; followers?: number | null; avgViews?: number | null; niche?: string; area?: string; quotePaise?: number | null; notes?: string };

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const audit = (tx: Db, actorId: string, action: string, entityId: string) => tx.insert(s.auditLogs).values({ actorId, action, entityId });
const live = (campaignId: string) => and(eq(s.prAssignments.campaignId, campaignId), isNull(s.prAssignments.removedAt));
const manager = (as: PrAs) => as === "owner" || as === "admin";
/** Commission is added on top of the quote. */
export const commission = (quotePaise: number, bps: number) => Math.round((quotePaise * bps) / 10_000);

/** Strangers, and a removed PR, get the same answer as a missing campaign. */
async function access(db: Db, userId: string, campaignId: string, lock = false) {
  const query = db.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  const [campaign] = lock ? await query.for("update") : await query;
  // The legacy sheet belongs to agency-run campaigns only, never PR-run ones.
  if (!campaign || !campaign.agencyId) throw new StatusError("NOT_FOUND");
  const [assignment] = await db.select().from(s.prAssignments).where(live(campaignId));
  const [member] = await db.select({ role: s.agencyMembers.role }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign.agencyId!), eq(s.agencyMembers.userId, userId)));
  const as: PrAs | undefined = member ? member.role : assignment?.userId === userId && campaign.prOn ? "pr" : undefined;
  // A campaign taken down by an admin is closed to its PR too. The agency or brand team can still read it.
  if (!as || (as === "pr" && campaign.removedAt)) throw new StatusError("NOT_FOUND");
  // Decision D5: PR access ends 7 days after the campaign deadline.
  if (as === "pr" && todayIn() > new Date(Date.parse(campaign.deadline) + 7 * 86_400_000).toISOString().slice(0, 10)) throw new StatusError("PR_ACCESS_ENDED");
  return { campaign, assignment, as };
}
async function only(db: Db, userId: string, campaignId: string, who: "pr" | "manager", lock = false) {
  const found = await access(db, userId, campaignId, lock);
  if (who === "pr" ? found.as !== "pr" : !manager(found.as)) throw new StatusError("FORBIDDEN");
  if (!found.campaign.prOn) throw new StatusError("PR_OFF");
  if (found.campaign.removedAt) throw new StatusError("NOT_FOUND");
  return found;
}

/** Turning PR off removes the PR's access. The rows are kept. */
export function setPr(db: Db, actorId: string, campaignId: string, on: boolean) {
  return db.transaction(async (tx) => {
    const { as, campaign } = await access(tx, actorId, campaignId, true);
    if (!manager(as)) throw new StatusError("FORBIDDEN");
    if (campaign.removedAt) throw new StatusError("NOT_FOUND");
    await tx.update(s.campaigns).set({ prOn: on }).where(eq(s.campaigns.id, campaignId));
    if (!on) await tx.update(s.prAssignments).set({ removedAt: new Date() }).where(live(campaignId));
    await audit(tx, actorId, on ? "pr.on" : "pr.off", campaignId);
    return { ok: true };
  });
}

/** A new link replaces the old link and the old PR. */
export function invite(db: Db, actorId: string, campaignId: string, terms: { commissionBps: number; budgetPaise: number }) {
  return db.transaction(async (tx) => {
    await only(tx, actorId, campaignId, "manager", true);
    await tx.update(s.prAssignments).set({ removedAt: new Date() }).where(live(campaignId));
    const token = randomBytes(32).toString("base64url");
    await tx.insert(s.prAssignments).values({ ...terms, campaignId, invitedBy: actorId, tokenHash: hash(token), expiresAt: new Date(Date.now() + 7 * 86_400_000) });
    await audit(tx, actorId, "pr.invited", campaignId);
    return { token };
  });
}
export function setTerms(db: Db, actorId: string, campaignId: string, terms: { commissionBps: number; budgetPaise: number }) {
  return db.transaction(async (tx) => {
    const { assignment } = await only(tx, actorId, campaignId, "manager", true);
    if (!assignment) throw new StatusError("NOT_FOUND");
    await tx.update(s.prAssignments).set(terms).where(eq(s.prAssignments.id, assignment.id));
    await audit(tx, actorId, "pr.terms_changed", campaignId);
    return { ok: true };
  });
}
export function removePr(db: Db, actorId: string, campaignId: string) {
  return db.transaction(async (tx) => {
    await only(tx, actorId, campaignId, "manager", true);
    await tx.update(s.prAssignments).set({ removedAt: new Date() }).where(live(campaignId));
    await audit(tx, actorId, "pr.removed", campaignId);
    return { ok: true };
  });
}

export function accept(db: Db, userId: string, token: string) {
  return db.transaction(async (tx) => {
    const [invited] = await tx.select().from(s.prAssignments).where(eq(s.prAssignments.tokenHash, hash(token))).for("update");
    if (!invited || invited.removedAt || invited.userId || invited.expiresAt < new Date()) throw new StatusError("INVITE_INVALID");
    await tx.select({ id: s.users.id }).from(s.users).where(eq(s.users.id, userId)).for("update");
    const [creator] = await tx.select({ id: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
    const [member] = await tx.select({ id: s.agencyMembers.userId }).from(s.agencyMembers).where(eq(s.agencyMembers.userId, userId));
    if (creator || member) throw new StatusError("PR_OWN_ACCOUNT");
    await tx.update(s.prAssignments).set({ userId }).where(eq(s.prAssignments.id, invited.id));
    await audit(tx, userId, "pr.joined", invited.campaignId);
    return { campaignId: invited.campaignId };
  });
}

/** The campaigns this PR works on. */
export async function mine(db: Db, userId: string) {
  const items = await db.select({ campaignId: s.campaigns.id, title: s.campaigns.title, area: s.campaigns.area, agencyName: s.agencies.name, rows: sql<number>`(select count(*)::int from pr_rows r where r.campaign_id = "campaigns"."id")` })
    .from(s.prAssignments).innerJoin(s.campaigns, eq(s.campaigns.id, s.prAssignments.campaignId)).innerJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
    .where(and(eq(s.prAssignments.userId, userId), isNull(s.prAssignments.removedAt), eq(s.campaigns.prOn, true), isNull(s.campaigns.removedAt), sql`${s.campaigns.deadline} >= (${todayIn()}::date - 7)`)).orderBy(asc(s.campaigns.deadline));
  return { items };
}

/** Rows with live profile figures. Phone only for Selected creators on this campaign (D8). */
async function rowsOf(db: Db, campaignId: string, ratings: Ratings = "none") {
  const rows = await db.select({ row: s.prRows, profile: s.creatorProfiles, name: s.users.name, phone: s.userContacts.phone }).from(s.prRows)
    .leftJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.prRows.creatorId))
    .leftJoin(s.users, eq(s.users.id, s.prRows.creatorId))
    .leftJoin(s.userContacts, eq(s.userContacts.userId, s.prRows.creatorId))
    .where(eq(s.prRows.campaignId, campaignId)).orderBy(asc(s.prRows.createdAt), asc(s.prRows.id));
  const apps = await db.select().from(s.applications).where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, ["Applied", "Shortlisted", ...FILLED])));
  const stamps = await stampsFor(db, rows.flatMap((r) => (r.profile ? [r.profile.userId] : [])), ratings);
  return rows.map(({ row, profile, name, phone }) => {
    // Linked rows carry a short Work Passport summary.
    const work = profile ? summarise(stamps.get(profile.userId)!) : null;
    const summary = work && { completed: work.completed, onTime: work.onTime, onTimeOf: work.onTimeOf, ...(ratings === "none" ? {} : { rating: work.rating }) };
    const app = apps.find((a) => a.creatorId === row.creatorId);
    const selected = !!app && FILLED.includes(app.status);
    const changed = !!app && !selected && row.quotePaise !== null && app.quotePaise !== row.quotePaise;
    const state = selected ? "selected" : row.decision !== "approved" ? row.decision : changed ? "price_changed" : !row.confirmedAt ? "approved" : !row.creatorId ? "needs_join" : app ? "confirm_again" : "waiting_apply";
    const source = !profile ? "Entered by PR" : profile.igSyncedAt ? "Synced from Instagram" : profile.igCheckedAt && profile.igVerified === profile.instagram ? "Checked by Fusio" : "Self-reported";
    return {
      id: row.id, linked: !!profile, instagram: row.instagram, link: row.link, notes: row.notes, comment: row.comment, decision: row.decision, state, source, passport: summary,
      name: profile ? name! : row.name, followers: profile ? profile.followers : row.followers, avgViews: profile ? profile.avgViews : row.avgViews,
      niche: profile ? profile.niche : row.niche, area: profile ? profile.area : row.area,
      quotePaise: selected ? app.quotePaise : row.quotePaise, appQuotePaise: app ? app.quotePaise : null,
      // Decision D8: PR sees the phone only once the creator is Selected on this campaign.
      ...(selected && phone ? { phone } : {}), paid: app?.status === "Paid",
    };
  });
}

export async function sheet(db: Db, userId: string, campaignId: string) {
  const { campaign, assignment, as } = await access(db, userId, campaignId);
  // Ratings follow the creator profile rule: a verified agency or brand team sees them, the PR does not.
  const [agency] = as === "pr" ? [] : await db.select({ approvalStatus: s.agencies.approvalStatus }).from(s.agencies).where(eq(s.agencies.id, campaign.agencyId!));
  const rows = campaign.prOn || as !== "pr" ? await rowsOf(db, campaignId, agency?.approvalStatus === "approved" ? "agency" : "none") : [];
  const bps = assignment?.commissionBps ?? 0;
  const [filled] = await db.select({ n: count() }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, FILLED)));
  const [pr] = assignment?.userId ? await db.select({ name: s.users.name }).from(s.users).where(eq(s.users.id, assignment.userId)) : [];
  const approved = rows.filter((r) => r.decision === "approved");
  const quotes = approved.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0);
  const fees = approved.reduce((sum, r) => sum + commission(r.quotePaise ?? 0, bps), 0);
  // Decision D5: expected at approval, earned only when the creator reaches Paid.
  const earned = approved.filter((r) => r.paid).reduce((sum, r) => sum + commission(r.quotePaise ?? 0, bps), 0);
  return {
    campaign: { id: campaign.id, title: campaign.title, area: campaign.area, status: campaign.status, payType: campaign.payType, spots: campaign.spots, filled: filled!.n, maxPaise: campaign.maxPaise, prOn: campaign.prOn },
    as, canEdit: as === "pr", canReview: manager(as),
    assignment: assignment ? { commissionBps: bps, budgetPaise: assignment.budgetPaise, joined: !!assignment.userId, prName: pr?.name ?? null } : null,
    rows: rows.map((r) => ({ ...r, commissionPaise: commission(r.quotePaise ?? 0, bps), earnedCommissionPaise: r.decision === "approved" && r.paid ? commission(r.quotePaise ?? 0, bps) : 0 })),
    totals: { count: rows.length, approved: approved.length, quotesPaise: quotes, commissionPaise: fees, expectedCommissionPaise: fees, earnedCommissionPaise: earned, totalPaise: quotes + fees },
  };
}

const profilesBy = (db: Db, instagram: string) => db.select({ creatorId: s.creatorProfiles.userId, name: s.users.name, area: s.creatorProfiles.area, niche: s.creatorProfiles.niche, followers: s.creatorProfiles.followers, checked: sql<boolean>`coalesce("creator_profiles"."ig_verified" = "creator_profiles"."instagram", false)`, synced: sql<boolean>`"creator_profiles"."ig_synced_at" is not null` })
  .from(s.creatorProfiles).innerJoin(s.users, eq(s.users.id, s.creatorProfiles.userId))
  .where(and(sql`lower(${s.creatorProfiles.instagram}) = ${instagram}`, isNull(s.users.deletedAt), isNull(s.users.suspendedAt))).limit(5);

/** One exact Instagram ID. There is no browsing. */
export async function lookup(db: Db, userId: string, campaignId: string, instagram: string) {
  await only(db, userId, campaignId, "pr");
  return { items: await profilesBy(db, instagram.toLowerCase()) };
}

export function addRow(db: Db, userId: string, campaignId: string, input: Details & { instagram: string; creatorId?: string }) {
  return db.transaction(async (tx) => {
    await only(tx, userId, campaignId, "pr", true);
    const instagram = input.instagram.toLowerCase();
    const matches = await profilesBy(tx, instagram);
    const match = input.creatorId ? matches.find((m) => m.creatorId === input.creatorId) : matches.find((m) => m.checked);
    if (input.creatorId && !match) throw new StatusError("NOT_FOUND");
    const rows = await tx.select({ instagram: s.prRows.instagram, creatorId: s.prRows.creatorId }).from(s.prRows).where(eq(s.prRows.campaignId, campaignId));
    if (rows.some((r) => r.instagram === instagram || (match && r.creatorId === match.creatorId))) throw new StatusError("DUPLICATE_ROW");
    const details = { ...input };
    delete details.creatorId;
    const [row] = await tx.insert(s.prRows).values({ ...details, instagram, name: match?.name ?? (input.name || instagram), creatorId: match?.creatorId ?? null, campaignId, addedBy: userId }).returning({ id: s.prRows.id });
    await audit(tx, userId, "pr.row_added", row!.id);
    return { id: row!.id, linked: !!match };
  });
}

async function rowFor(db: Db, campaignId: string, rowId: string) {
  const [row] = await db.select().from(s.prRows).where(and(eq(s.prRows.id, rowId), eq(s.prRows.campaignId, campaignId))).for("update");
  if (!row) throw new StatusError("NOT_FOUND");
  if (row.creatorId) {
    const [done] = await db.select({ id: s.applications.id }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), eq(s.applications.creatorId, row.creatorId), inArray(s.applications.status, FILLED))).limit(1);
    if (done) throw new StatusError("ROW_LOCKED");
  }
  return row;
}

/** Changing who or how much sends an approved, sent or rejected row back to draft. */
export function updateRow(db: Db, userId: string, campaignId: string, rowId: string, input: Details) {
  return db.transaction(async (tx) => {
    await only(tx, userId, campaignId, "pr", true);
    const row = await rowFor(tx, campaignId, rowId);
    const redo = (input.quotePaise !== undefined && input.quotePaise !== row.quotePaise) || (!row.creatorId && input.name !== undefined && input.name !== row.name);
    await tx.update(s.prRows).set({ ...input, ...(redo ? { decision: "draft" as const, confirmedAt: null } : {}) }).where(eq(s.prRows.id, rowId));
    await audit(tx, userId, redo ? "pr.row_changed_needs_approval" : "pr.row_changed", rowId);
    return { ok: true };
  });
}
export function removeRow(db: Db, userId: string, campaignId: string, rowId: string) {
  return db.transaction(async (tx) => {
    await only(tx, userId, campaignId, "pr", true);
    await rowFor(tx, campaignId, rowId);
    await tx.delete(s.prRows).where(eq(s.prRows.id, rowId));
    await audit(tx, userId, "pr.row_removed", rowId);
    return { ok: true };
  });
}

export function send(db: Db, userId: string, campaignId: string) {
  return db.transaction(async (tx) => {
    const { campaign } = await only(tx, userId, campaignId, "pr", true);
    const drafts = await tx.select().from(s.prRows).where(and(eq(s.prRows.campaignId, campaignId), eq(s.prRows.decision, "draft")));
    if (!drafts.length) throw new StatusError("NOTHING_TO_SEND");
    if (campaign.payType !== "barter" && drafts.some((r) => !r.quotePaise)) throw new StatusError("QUOTE_REQUIRED");
    await tx.update(s.prRows).set({ decision: "sent" }).where(inArray(s.prRows.id, drafts.map((r) => r.id)));
    const managers = await tx.select({ userId: s.agencyMembers.userId }).from(s.agencyMembers).where(and(eq(s.agencyMembers.agencyId, campaign.agencyId!), inArray(s.agencyMembers.role, ["owner", "admin"])));
    if (managers.length) await tx.insert(s.notifications).values(managers.map((m) => ({ userId: m.userId, kind: "pr.sent", entityId: campaignId })));
    await audit(tx, userId, "pr.sent", campaignId);
    return { sent: drafts.length };
  });
}

/** quotePaise is the price the reviewer saw, so a price that changed meanwhile is never approved by mistake. */
export function review(db: Db, userId: string, campaignId: string, rowId: string, input: { decision?: "approved" | "rejected"; comment?: string; quotePaise?: number }) {
  return db.transaction(async (tx) => {
    const { assignment } = await only(tx, userId, campaignId, "manager", true);
    const row = await rowFor(tx, campaignId, rowId);
    if (row.decision === "draft") throw new StatusError("INVALID_TRANSITION");
    let price = row.quotePaise;
    if (input.decision === "approved" && row.creatorId) {
      const [app] = await tx.select({ quotePaise: s.applications.quotePaise }).from(s.applications).where(and(eq(s.applications.campaignId, campaignId), eq(s.applications.creatorId, row.creatorId), inArray(s.applications.status, ["Applied", "Shortlisted"])));
      if (app) price = app.quotePaise;
    }
    if (input.decision === "approved" && (input.quotePaise ?? 0) !== (price ?? 0)) throw new StatusError("PRICE_CHANGED");
    await tx.update(s.prRows).set({
      ...(input.decision ? { decision: input.decision, quotePaise: price, confirmedAt: input.decision === "approved" && price === row.quotePaise ? row.confirmedAt : null } : {}),
      ...(input.comment !== undefined ? { comment: input.comment } : {}),
    }).where(eq(s.prRows.id, rowId));
    if (assignment?.userId) await tx.insert(s.notifications).values({ userId: assignment.userId, kind: "pr.reviewed", entityId: campaignId });
    await audit(tx, userId, input.decision ? `pr.row_${input.decision}` : "pr.row_commented", rowId);
    return { ok: true };
  });
}

/**
 * Creators with a matching application become Selected. Nobody is applied for: others are invited to apply,
 * or wait to join. Spots are checked first, so it is all or nothing.
 */
export function confirm(db: Db, userId: string, campaignId: string) {
  return db.transaction(async (tx) => {
    const { campaign } = await only(tx, userId, campaignId, "manager", true);
    if (campaign.status === "draft") throw new StatusError("INVALID_TRANSITION");
    const rows = await tx.select().from(s.prRows).where(and(eq(s.prRows.campaignId, campaignId), eq(s.prRows.decision, "approved"))).for("update");
    const apps = await tx.select().from(s.applications).where(eq(s.applications.campaignId, campaignId)).for("update");
    const picked: (typeof apps)[number][] = [];
    const result = { selected: 0, waiting: 0, needsJoin: 0, priceChanged: 0 };
    for (const row of rows) {
      // Someone added by Instagram ID who has since joined is linked once an admin has checked that ID.
      if (!row.creatorId) {
        const match = (await profilesBy(tx, row.instagram)).find((m) => m.checked);
        const [taken] = match ? await tx.select({ id: s.prRows.id }).from(s.prRows).where(and(eq(s.prRows.campaignId, campaignId), eq(s.prRows.creatorId, match.creatorId))) : [];
        if (match && !taken) {
          await tx.update(s.prRows).set({ creatorId: match.creatorId, name: match.name }).where(eq(s.prRows.id, row.id));
          await audit(tx, userId, "pr.row_linked", row.id);
          row.creatorId = match.creatorId;
        }
      }
      const theirs = apps.filter((a) => a.creatorId === row.creatorId);
      if (theirs.some((a) => FILLED.includes(a.status))) continue;
      const open = theirs.find((a) => a.status === "Applied" || a.status === "Shortlisted");
      if (open && open.quotePaise !== (row.quotePaise ?? 0) && campaign.payType !== "barter") { result.priceChanged++; continue; }
      // Decision D4: selection waits until the creator's Instagram is verified.
      if (open && !(await instagramVerified(tx, open.creatorId))) { result.waiting++; continue; }
      await tx.update(s.prRows).set({ confirmedAt: new Date() }).where(eq(s.prRows.id, row.id));
      if (open) picked.push(open);
      else if (!row.creatorId) result.needsJoin++;
      else {
        result.waiting++;
        if (campaign.status !== "published") continue;
        const [told] = await tx.select({ id: s.notifications.id }).from(s.notifications).where(and(eq(s.notifications.userId, row.creatorId), eq(s.notifications.entityId, campaignId), eq(s.notifications.kind, "pr.invited"))).limit(1);
        if (!told) await tx.insert(s.notifications).values({ userId: row.creatorId, kind: "pr.invited", entityId: campaignId });
      }
    }
    const filled = apps.filter((a) => FILLED.includes(a.status)).length;
    if (picked.length && filled + picked.length > campaign.spots) throw new StatusError("NO_SPOTS");
    for (const app of picked) {
      if (app.status === "Applied") await record(tx, app, "Shortlisted", userId);
      await record(tx, { ...app, status: "Shortlisted" }, "Selected", userId);
      result.selected++;
    }
    // As on the applicants screen: once the last spot is filled, everyone still waiting is closed and told.
    if (picked.length && filled + picked.length >= campaign.spots) {
      for (const app of apps) if ((app.status === "Applied" || app.status === "Shortlisted") && !picked.some((p) => p.id === app.id)) await record(tx, app, "Closed", userId);
    }
    await audit(tx, userId, "pr.confirmed", campaignId);
    return result;
  });
}

const states: Record<string, string> = { draft: "Draft", sent: "Waiting for review", approved: "Approved", rejected: "Rejected", selected: "Selected", price_changed: "Price changed, approve again", needs_join: "Needs to join Fusio", waiting_apply: "Waiting for creator to apply", confirm_again: "Applied, confirm again" };
/** A cell starting like a formula is made plain text, so Excel does not run it. */
export const cell = (value: unknown) => {
  const text = String(value ?? "");
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};
export async function exportCsv(db: Db, userId: string, campaignId: string) {
  const data = await sheet(db, userId, campaignId);
  const rupees = (paise: number | null) => (paise === null ? "" : paise / 100);
  const head = ["Name", "Instagram ID", "Link", "Followers", "Avg views", "Figures from", "Niche", "Area", "Quote (INR)", "Commission (INR)", "Total (INR)", "Status", "Notes", "Review comment"];
  const lines = data.rows.map((r) => [r.name, r.instagram, r.link || `https://www.instagram.com/${r.instagram}/`, r.followers, r.avgViews, r.source, r.niche, r.area, rupees(r.quotePaise), rupees(r.commissionPaise), rupees((r.quotePaise ?? 0) + r.commissionPaise), states[r.state], r.notes, r.comment]);
  await audit(db, userId, "pr.exported", campaignId);
  return { csv: [head, ...lines].map((line) => line.map(cell).join(",")).join("\r\n") };
}
