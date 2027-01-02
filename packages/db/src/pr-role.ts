// Approved-PR role: a creator on the same login, approved by a platform admin.
// An approved PR posts campaigns only inside a circle (never publicly or in
// Discover), and sends creator shortlists to agencies. A creator's payment
// details leave Fusio only with that creator's consent for that shortlist.
// The legacy agency-invited PR sheet (pr.ts, pr_assignments/pr_rows) is separate
// and keeps working unchanged. actorId always comes from the verified login.
import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { changeStatus, FILLED, record, StatusError, todayIn } from "./applications.ts";
import { cell, commission } from "./pr.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
const audit = (tx: Db, actorId: string, action: string, entityId: string) => tx.insert(s.auditLogs).values({ actorId, action, entityId });
const notify = (tx: Db, userId: string, kind: string, entityId: string) => tx.insert(s.notifications).values({ userId, kind, entityId });

export type PrRoleStatus = "none" | "pending" | "approved" | "rejected";
export type CommissionPayer = "creator" | "brand";

async function requireAdmin(db: Db, userId: string) {
  const [admin] = await db.select({ userId: s.platformAdmins.userId }).from(s.platformAdmins).where(eq(s.platformAdmins.userId, userId));
  if (!admin) throw new StatusError("FORBIDDEN");
}
async function requireCreator(db: Db, userId: string) {
  const [profile] = await db.select({ userId: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
  if (!profile) throw new StatusError("PROFILE_REQUIRED");
}
/** Only an approved PR may do PR work. Pending, rejected and never-asked all stop here. */
export async function requireApprovedPr(db: Db, userId: string) {
  const [profile] = await db.select().from(s.prProfiles).where(eq(s.prProfiles.userId, userId));
  if (!profile || profile.status !== "approved") throw new StatusError("PR_NOT_APPROVED");
  return profile;
}
export async function isApprovedPr(db: Db, userId: string) {
  const [profile] = await db.select({ status: s.prProfiles.status }).from(s.prProfiles).where(eq(s.prProfiles.userId, userId));
  return profile?.status === "approved";
}

const profileView = (p: typeof s.prProfiles.$inferSelect) => ({
  userId: p.userId, status: p.status, justification: p.justification, agenciesWorked: p.agenciesWorked,
  whatsapp: p.whatsapp, reviewedAt: p.reviewedAt, reviewReason: p.reviewReason, createdAt: p.createdAt, updatedAt: p.updatedAt,
});

/** The signed-in creator's own PR request/profile, or status "none". */
export async function myStatus(db: Db, userId: string) {
  const [profile] = await db.select().from(s.prProfiles).where(eq(s.prProfiles.userId, userId));
  return { status: (profile?.status ?? "none") as PrRoleStatus, isApprovedPr: profile?.status === "approved", profile: profile ? profileView(profile) : null };
}

export type PrRequestInput = { justification: string; agenciesWorked: string; whatsapp: string };
/** Only a creator may ask, on their own login. Asking again while pending edits the
 * request; asking again after a rejection starts a fresh review. */
export function requestRole(db: Db, userId: string, input: PrRequestInput) {
  return db.transaction(async (tx) => {
    await requireCreator(tx, userId);
    const fields = { justification: input.justification.trim(), agenciesWorked: input.agenciesWorked.trim(), whatsapp: input.whatsapp.trim() };
    if (!fields.justification || !fields.agenciesWorked || !fields.whatsapp) throw new StatusError("REASON_REQUIRED");
    const [current] = await tx.select().from(s.prProfiles).where(eq(s.prProfiles.userId, userId)).for("update");
    if (current?.status === "approved") throw new StatusError("INVALID_TRANSITION");
    const [saved] = await tx.insert(s.prProfiles).values({ userId, status: "pending", ...fields })
      .onConflictDoUpdate({ target: s.prProfiles.userId, set: { status: "pending", ...fields, reviewedBy: null, reviewedAt: null, reviewReason: null, updatedAt: new Date() } })
      .returning();
    await audit(tx, userId, current ? "pr_role.rerequested" : "pr_role.requested", userId);
    return { status: saved!.status, profile: profileView(saved!) };
  });
}

/** Admin queue. Defaults to pending requests, oldest first. */
export async function adminList(db: Db, adminId: string, status: PrRoleStatus = "pending") {
  await requireAdmin(db, adminId);
  if (status === "none") return { items: [] };
  const rows = await db.select({ profile: s.prProfiles, name: s.users.name, instagram: s.creatorProfiles.instagram, followers: s.creatorProfiles.followers, area: s.creatorProfiles.area, niche: s.creatorProfiles.niche })
    .from(s.prProfiles).innerJoin(s.users, eq(s.users.id, s.prProfiles.userId)).innerJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.prProfiles.userId))
    .where(eq(s.prProfiles.status, status)).orderBy(asc(s.prProfiles.createdAt), asc(s.prProfiles.userId)).limit(100);
  return { items: rows.map(({ profile, ...creator }) => ({ ...profileView(profile), creator })) };
}

/** Admin only. A rejection must carry its reason; the creator is told either way. */
export function adminReview(db: Db, adminId: string, userId: string, decision: "approved" | "rejected", reason?: string) {
  return db.transaction(async (tx) => {
    await requireAdmin(tx, adminId);
    if (decision === "rejected" && !reason?.trim()) throw new StatusError("REASON_REQUIRED");
    const [current] = await tx.select().from(s.prProfiles).where(eq(s.prProfiles.userId, userId)).for("update");
    if (!current) throw new StatusError("NOT_FOUND");
    if (current.status !== "pending") throw new StatusError("INVALID_TRANSITION");
    const [saved] = await tx.update(s.prProfiles)
      .set({ status: decision, reviewedBy: adminId, reviewedAt: new Date(), reviewReason: reason?.trim() || null, updatedAt: new Date() })
      .where(eq(s.prProfiles.userId, userId)).returning();
    await notify(tx, userId, `pr_role.${decision}`, userId);
    await audit(tx, adminId, `pr_role.${decision}`, userId);
    return { status: saved!.status, profile: profileView(saved!) };
  });
}

// ---------------------------------------------------------------- campaigns
// PR campaigns reuse campaigns/applications, with prOwnerId as the runner and
// agencyId null. They are circle-only: a target circle is required, visibility
// is forced to "circle", and listCampaigns (Discover/home/search) excludes them.

export type PrCampaignFields = {
  title: string; area: string; minPaise: number; maxPaise: number; spots: number; deadline: string;
  circleId: string; payType?: "paid" | "barter" | "mixed"; barter?: string; category?: string;
  deliverables?: string; minFollowers?: number; maxFollowers?: number | null; description?: string;
  city?: string; visitOn?: string | null; postBy?: string | null; submitBy?: string | null;
  usageRights?: string; payWithinDays?: number | null;
};
export type PrCampaignPatch = Partial<Omit<PrCampaignFields, "circleId">> & { circleId?: string };

/** The PR must belong to the circle they post in. No circle, no campaign. */
async function requireCircleMember(db: Db, userId: string, circleId: string | undefined) {
  if (!circleId) throw new StatusError("CIRCLE_REQUIRED");
  const [circle] = await db.select({ id: s.circles.id }).from(s.circles).where(and(eq(s.circles.id, circleId), isNull(s.circles.removedAt)));
  if (!circle) throw new StatusError("NOT_FOUND");
  const [member] = await db.select({ circleId: s.circleMembers.circleId }).from(s.circleMembers)
    .where(and(eq(s.circleMembers.circleId, circleId), eq(s.circleMembers.userId, userId)));
  if (!member) throw new StatusError("FORBIDDEN");
  return circleId;
}
function checkPay(c: { payType?: string; barter?: string; minPaise: number; maxPaise: number }) {
  const type = c.payType ?? "paid";
  const cashOk = type === "barter" ? c.minPaise === 0 && c.maxPaise === 0 : c.minPaise > 0 && c.maxPaise >= c.minPaise;
  if (!cashOk) throw new StatusError("INVALID_PAY_RANGE");
  if (type !== "paid" && !c.barter?.trim()) throw new StatusError("BARTER_DETAILS");
  return { barter: type === "paid" ? "" : c.barter!.trim() };
}
async function ownCampaign(db: Db, userId: string, campaignId: string, lock = false) {
  const query = db.select().from(s.campaigns).where(eq(s.campaigns.id, campaignId));
  const [campaign] = lock ? await query.for("update") : await query;
  if (!campaign || campaign.prOwnerId !== userId) throw new StatusError("NOT_FOUND");
  return campaign;
}
const campaignView = async (db: Db, campaign: typeof s.campaigns.$inferSelect) => {
  const circles = await db.select({ id: s.campaignCircles.circleId, name: s.circles.name }).from(s.campaignCircles)
    .innerJoin(s.circles, eq(s.circles.id, s.campaignCircles.circleId)).where(eq(s.campaignCircles.campaignId, campaign.id));
  const [filled] = await db.select({ n: count() }).from(s.applications).where(and(eq(s.applications.campaignId, campaign.id), inArray(s.applications.status, FILLED)));
  const [applicants] = await db.select({ n: count() }).from(s.applications).where(eq(s.applications.campaignId, campaign.id));
  const rest: Partial<typeof campaign> = { ...campaign };
  delete rest.brandBudgetPaise;
  return { ...rest, circleId: circles[0]?.id ?? null, circleIds: circles.map((c) => c.id), circles, filled: filled!.n, applicants: applicants!.n };
};

export function createPrCampaign(db: Db, userId: string, fields: PrCampaignFields, today = todayIn()) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const circleId = await requireCircleMember(tx, userId, fields.circleId);
    if (fields.deadline < today) throw new StatusError("DEADLINE_PASSED");
    const columns: Partial<PrCampaignFields> = { ...fields };
    delete columns.circleId;
    const [campaign] = await tx.insert(s.campaigns)
      .values({ ...(columns as Omit<PrCampaignFields, "circleId">), ...checkPay(columns as PrCampaignFields), agencyId: null, prOwnerId: userId, visibility: "circle", prOn: false })
      .returning();
    await tx.insert(s.campaignCircles).values({ campaignId: campaign!.id, circleId });
    await audit(tx, userId, "pr_campaign.created", campaign!.id);
    return campaignView(tx, campaign!);
  });
}

export async function listPrCampaigns(db: Db, userId: string) {
  await requireApprovedPr(db, userId);
  const rows = await db.select().from(s.campaigns).where(eq(s.campaigns.prOwnerId, userId))
    .orderBy(asc(s.campaigns.deadline), asc(s.campaigns.id)).limit(100);
  return { items: await Promise.all(rows.map((c) => campaignView(db, c))) };
}

export async function getPrCampaign(db: Db, userId: string, campaignId: string) {
  await requireApprovedPr(db, userId);
  return campaignView(db, await ownCampaign(db, userId, campaignId));
}

/** Draft edits only, like agency campaigns. Moving circles needs membership there too. */
export function updatePrCampaign(db: Db, userId: string, campaignId: string, fields: PrCampaignPatch, today = todayIn()) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const current = await ownCampaign(tx, userId, campaignId, true);
    if (current.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    const { circleId, ...columns } = fields;
    const next = { ...current, ...columns };
    if (fields.deadline && fields.deadline < today) throw new StatusError("DEADLINE_PASSED");
    const [campaign] = await tx.update(s.campaigns).set({ ...columns, ...checkPay(next), visibility: "circle" })
      .where(eq(s.campaigns.id, campaignId)).returning();
    if (circleId) {
      await requireCircleMember(tx, userId, circleId);
      await tx.delete(s.campaignCircles).where(eq(s.campaignCircles.campaignId, campaignId));
      await tx.insert(s.campaignCircles).values({ campaignId, circleId });
    }
    await audit(tx, userId, "pr_campaign.updated", campaignId);
    return campaignView(tx, campaign!);
  });
}

export function publishPrCampaign(db: Db, userId: string, campaignId: string, today = todayIn()) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const current = await ownCampaign(tx, userId, campaignId, true);
    if (current.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    // Publishing without a live target circle would strand the campaign nowhere.
    const targets = await tx.select({ circleId: s.campaignCircles.circleId }).from(s.campaignCircles)
      .innerJoin(s.circles, and(eq(s.circles.id, s.campaignCircles.circleId), isNull(s.circles.removedAt)))
      .where(eq(s.campaignCircles.campaignId, campaignId));
    if (!targets.length) throw new StatusError("CIRCLE_REQUIRED");
    if (current.deadline < today) throw new StatusError("DEADLINE_PASSED");
    if (current.description.trim().length < 30 || !current.deliverables.trim()) throw new StatusError("INCOMPLETE_CAMPAIGN");
    checkPay(current);
    const [campaign] = await tx.update(s.campaigns).set({ status: "published", visibility: "circle" })
      .where(eq(s.campaigns.id, campaignId)).returning();
    await audit(tx, userId, "pr_campaign.published", campaignId);
    return campaignView(tx, campaign!);
  });
}

function movePrCampaign(db: Db, userId: string, campaignId: string, from: string[], to: "paused" | "published" | "closed", today = todayIn()) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const current = await ownCampaign(tx, userId, campaignId, true);
    if (!from.includes(current.status)) throw new StatusError("INVALID_TRANSITION");
    if (to === "published" && current.deadline < today) throw new StatusError("DEADLINE_PASSED");
    const [campaign] = await tx.update(s.campaigns).set({ status: to }).where(eq(s.campaigns.id, campaignId)).returning();
    if (to === "closed") {
      const waiting = await tx.select().from(s.applications)
        .where(and(eq(s.applications.campaignId, campaignId), inArray(s.applications.status, ["Applied", "Shortlisted"]))).for("update");
      for (const app of waiting) await record(tx, app, "Closed", userId);
    }
    await audit(tx, userId, `pr_campaign.${to === "closed" ? "closed" : to === "paused" ? "paused" : "resumed"}`, campaignId);
    return campaignView(tx, campaign!);
  });
}
export const pausePrCampaign = (db: Db, userId: string, campaignId: string) => movePrCampaign(db, userId, campaignId, ["published"], "paused");
export const resumePrCampaign = (db: Db, userId: string, campaignId: string) => movePrCampaign(db, userId, campaignId, ["paused"], "published");
export const closePrCampaign = (db: Db, userId: string, campaignId: string) => movePrCampaign(db, userId, campaignId, ["published", "paused"], "closed");

/** Applicants to the PR's own campaign. Phones follow the usual rule: Selected onwards. */
export async function prApplicants(db: Db, userId: string, campaignId: string) {
  await requireApprovedPr(db, userId);
  await ownCampaign(db, userId, campaignId);
  const rows = await db.select({
    id: s.applications.id, creatorId: s.applications.creatorId, status: s.applications.status,
    quotePaise: s.applications.quotePaise, message: s.applications.message, availableOn: s.applications.availableOn,
    deliveryDays: s.applications.deliveryDays, createdAt: s.applications.createdAt,
    name: s.users.name, instagram: s.creatorProfiles.instagram, followers: s.creatorProfiles.followers,
    area: s.creatorProfiles.area, niche: s.creatorProfiles.niche, phone: s.userContacts.phone,
  }).from(s.applications)
    .innerJoin(s.users, eq(s.users.id, s.applications.creatorId))
    .innerJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.applications.creatorId))
    .leftJoin(s.userContacts, eq(s.userContacts.userId, s.applications.creatorId))
    .where(eq(s.applications.campaignId, campaignId)).orderBy(asc(s.applications.createdAt), asc(s.applications.id)).limit(200);
  return { items: rows.map(({ phone, ...row }) => ({ ...row, ...(phone && FILLED.includes(row.status) ? { phone } : {}) })) };
}

/** Shortlist/select/reject an applicant. changeStatus already gives the PR owner
 * owner rights on their own campaign, including applying to it themselves. */
export async function prApplicationStatus(db: Db, userId: string, campaignId: string, applicationId: string, to: "Shortlisted" | "Selected" | "Rejected" | "Cancelled", reason?: string) {
  await requireApprovedPr(db, userId);
  await ownCampaign(db, userId, campaignId);
  const [app] = await db.select({ campaignId: s.applications.campaignId }).from(s.applications).where(eq(s.applications.id, applicationId));
  if (!app || app.campaignId !== campaignId) throw new StatusError("NOT_FOUND");
  await changeStatus(db, userId, applicationId, to, reason);
  return { ok: true };
}

// --------------------------------------------------------------- shortlists
export type ShortlistFields = {
  title?: string; campaignId?: string | null; agencyId?: string | null;
  externalAgencyName?: string | null; externalWhatsapp?: string | null;
  commissionPayer?: CommissionPayer; commissionBps?: number | null; commissionAmountPaise?: number | null;
};

async function checkShortlistRefs(db: Db, userId: string, fields: ShortlistFields) {
  if (fields.campaignId) {
    const [campaign] = await db.select({ id: s.campaigns.id, prOwnerId: s.campaigns.prOwnerId }).from(s.campaigns).where(eq(s.campaigns.id, fields.campaignId));
    // A shortlist may name the PR's own campaign, or no campaign. Never someone else's.
    if (!campaign || campaign.prOwnerId !== userId) throw new StatusError("NOT_FOUND");
  }
  if (fields.agencyId) {
    const [agency] = await db.select({ id: s.agencies.id }).from(s.agencies).where(eq(s.agencies.id, fields.agencyId));
    if (!agency) throw new StatusError("NOT_FOUND");
  }
  if (fields.agencyId && fields.externalAgencyName?.trim()) throw new StatusError("INVALID_TRANSITION");
}
const cleanShortlist = (fields: ShortlistFields) => ({
  ...(fields.title !== undefined ? { title: fields.title.trim() } : {}),
  ...(fields.campaignId !== undefined ? { campaignId: fields.campaignId } : {}),
  ...(fields.agencyId !== undefined ? { agencyId: fields.agencyId } : {}),
  ...(fields.externalAgencyName !== undefined ? { externalAgencyName: fields.externalAgencyName?.trim() || null } : {}),
  ...(fields.externalWhatsapp !== undefined ? { externalWhatsapp: fields.externalWhatsapp?.trim() || null } : {}),
  ...(fields.commissionPayer !== undefined ? { commissionPayer: fields.commissionPayer } : {}),
  ...(fields.commissionBps !== undefined ? { commissionBps: fields.commissionBps } : {}),
  ...(fields.commissionAmountPaise !== undefined ? { commissionAmountPaise: fields.commissionAmountPaise } : {}),
});

/** Commission: a flat amount wins; otherwise bps of each quote, rounded per creator. */
export function commissionSummary(list: typeof s.prShortlists.$inferSelect, rows: { quotePaise: number | null; consentStatus: string }[]) {
  const quotesPaise = rows.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0);
  const commissionPaise = list.commissionAmountPaise ?? rows.reduce((sum, r) => sum + commission(r.quotePaise ?? 0, list.commissionBps ?? 0), 0);
  const creatorPaysPaise = list.commissionPayer === "creator" ? commissionPaise : 0;
  const brandPaysPaise = list.commissionPayer === "brand" ? commissionPaise : 0;
  return {
    rows: rows.length, consented: rows.filter((r) => r.consentStatus === "approved").length,
    quotesPaise, commissionPaise, commissionPayer: list.commissionPayer,
    commissionBps: list.commissionBps, commissionAmountPaise: list.commissionAmountPaise,
    creatorPaysPaise, brandPaysPaise,
    // What creators receive after a creator-paid commission, and what the
    // agency/brand pays in total when the brand pays the commission on top.
    creatorsReceivePaise: quotesPaise - creatorPaysPaise,
    agencyTotalPaise: quotesPaise + brandPaysPaise,
  };
}

type RowView = ReturnType<typeof rowView>;
function rowView(row: typeof s.prShortlistRows.$inferSelect, creator: { name: string; instagram: string; followers: number; area: string; niche: string }, showPayment: boolean) {
  return {
    id: row.id, creatorId: row.creatorId, ...creator, quotePaise: row.quotePaise,
    consentStatus: row.consentStatus,
    // Payment details exist only behind approved consent, for every reader.
    paymentDetails: showPayment && row.consentStatus === "approved" ? row.paymentDetails : null,
    createdAt: row.createdAt,
  };
}
async function shortlistRows(db: Db, shortlistId: string, showPayment: boolean): Promise<RowView[]> {
  const rows = await db.select({ row: s.prShortlistRows, name: s.users.name, instagram: s.creatorProfiles.instagram, followers: s.creatorProfiles.followers, area: s.creatorProfiles.area, niche: s.creatorProfiles.niche })
    .from(s.prShortlistRows).innerJoin(s.users, eq(s.users.id, s.prShortlistRows.creatorId))
    .innerJoin(s.creatorProfiles, eq(s.creatorProfiles.userId, s.prShortlistRows.creatorId))
    .where(eq(s.prShortlistRows.shortlistId, shortlistId)).orderBy(asc(s.prShortlistRows.createdAt), asc(s.prShortlistRows.id));
  return rows.map(({ row, ...creator }) => rowView(row, creator, showPayment));
}
async function shortlistView(db: Db, list: typeof s.prShortlists.$inferSelect, showPayment: boolean) {
  const rows = await shortlistRows(db, list.id, showPayment);
  const [agency] = list.agencyId ? await db.select({ id: s.agencies.id, name: s.agencies.name, kind: s.agencies.kind }).from(s.agencies).where(eq(s.agencies.id, list.agencyId)) : [];
  const [campaign] = list.campaignId ? await db.select({ id: s.campaigns.id, title: s.campaigns.title }).from(s.campaigns).where(eq(s.campaigns.id, list.campaignId)) : [];
  return {
    id: list.id, prUserId: list.prUserId, title: list.title, status: list.status, sentAt: list.sentAt,
    campaignId: list.campaignId, campaignTitle: campaign?.title ?? null,
    agencyId: list.agencyId, agencyName: agency?.name ?? null,
    externalAgencyName: list.externalAgencyName, externalWhatsapp: list.externalWhatsapp,
    commissionPayer: list.commissionPayer, commissionBps: list.commissionBps, commissionAmountPaise: list.commissionAmountPaise,
    createdAt: list.createdAt, updatedAt: list.updatedAt, rows, summary: commissionSummary(list, rows),
  };
}
async function ownShortlist(db: Db, userId: string, shortlistId: string, lock = false) {
  const query = db.select().from(s.prShortlists).where(eq(s.prShortlists.id, shortlistId));
  const [list] = lock ? await query.for("update") : await query;
  if (!list || list.prUserId !== userId) throw new StatusError("NOT_FOUND");
  return list;
}

export function createShortlist(db: Db, userId: string, fields: ShortlistFields) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    await checkShortlistRefs(tx, userId, fields);
    const [list] = await tx.insert(s.prShortlists).values({ prUserId: userId, ...cleanShortlist(fields) }).returning();
    await audit(tx, userId, "pr_shortlist.created", list!.id);
    return shortlistView(tx, list!, true);
  });
}
export async function listShortlists(db: Db, userId: string) {
  await requireApprovedPr(db, userId);
  const rows = await db.select().from(s.prShortlists).where(eq(s.prShortlists.prUserId, userId))
    .orderBy(desc(s.prShortlists.createdAt), desc(s.prShortlists.id)).limit(100);
  return { items: await Promise.all(rows.map((l) => shortlistView(db, l, true))) };
}
export async function getShortlist(db: Db, userId: string, shortlistId: string) {
  await requireApprovedPr(db, userId);
  return shortlistView(db, await ownShortlist(db, userId, shortlistId), true);
}
export function updateShortlist(db: Db, userId: string, shortlistId: string, fields: ShortlistFields) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const current = await ownShortlist(tx, userId, shortlistId, true);
    if (current.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    await checkShortlistRefs(tx, userId, { ...current, ...fields });
    const [list] = await tx.update(s.prShortlists).set({ ...cleanShortlist(fields), updatedAt: new Date() })
      .where(eq(s.prShortlists.id, shortlistId)).returning();
    await audit(tx, userId, "pr_shortlist.updated", shortlistId);
    return shortlistView(tx, list!, true);
  });
}
export function deleteShortlist(db: Db, userId: string, shortlistId: string) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const current = await ownShortlist(tx, userId, shortlistId, true);
    if (current.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    await tx.delete(s.prConsents).where(eq(s.prConsents.shortlistId, shortlistId));
    await tx.delete(s.prShortlistRows).where(eq(s.prShortlistRows.shortlistId, shortlistId));
    await tx.delete(s.prShortlists).where(eq(s.prShortlists.id, shortlistId));
    await audit(tx, userId, "pr_shortlist.deleted", shortlistId);
    return { ok: true };
  });
}

export function addShortlistRow(db: Db, userId: string, shortlistId: string, input: { creatorId?: string; instagram?: string; quotePaise?: number | null }) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const list = await ownShortlist(tx, userId, shortlistId, true);
    if (list.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    // By username, only a creator whose Instagram an admin has verified can be found.
    let creatorId = input.creatorId;
    if (!creatorId) {
      const found = await tx.select({ id: s.creatorProfiles.userId }).from(s.creatorProfiles)
        .where(sql`lower(${s.creatorProfiles.instagram}) = lower(${input.instagram ?? ""}) and ${s.creatorProfiles.igVerified} = ${s.creatorProfiles.instagram} and ${s.creatorProfiles.instagram} <> ''`).limit(2);
      if (found.length !== 1) throw new StatusError("NO_VERIFIED_CREATOR");
      creatorId = found[0]!.id;
    }
    await requireCreator(tx, creatorId).catch(() => { throw new StatusError("NOT_FOUND"); });
    const [existing] = await tx.select({ id: s.prShortlistRows.id }).from(s.prShortlistRows)
      .where(and(eq(s.prShortlistRows.shortlistId, shortlistId), eq(s.prShortlistRows.creatorId, creatorId)));
    if (existing) throw new StatusError("DUPLICATE_ROW");
    const [row] = await tx.insert(s.prShortlistRows)
      .values({ shortlistId, creatorId, quotePaise: input.quotePaise ?? null }).returning();
    await audit(tx, userId, "pr_shortlist.row_added", row!.id);
    return { id: row!.id, creatorId: row!.creatorId, quotePaise: row!.quotePaise, consentStatus: row!.consentStatus };
  });
}
export function updateShortlistRow(db: Db, userId: string, shortlistId: string, rowId: string, input: { quotePaise?: number | null }) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const list = await ownShortlist(tx, userId, shortlistId, true);
    if (list.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    const [row] = await tx.select().from(s.prShortlistRows)
      .where(and(eq(s.prShortlistRows.id, rowId), eq(s.prShortlistRows.shortlistId, shortlistId))).for("update");
    if (!row) throw new StatusError("NOT_FOUND");
    // A new quote is a new deal: consent given for the old one does not carry over.
    const requote = input.quotePaise !== undefined && input.quotePaise !== row.quotePaise;
    await tx.update(s.prShortlistRows).set({
      ...(input.quotePaise !== undefined ? { quotePaise: input.quotePaise } : {}),
      ...(requote ? { consentStatus: "not_requested" as const, paymentDetails: null } : {}),
    }).where(eq(s.prShortlistRows.id, rowId));
    if (requote) await tx.delete(s.prConsents).where(eq(s.prConsents.rowId, rowId));
    await audit(tx, userId, "pr_shortlist.row_updated", rowId);
    return { ok: true, consentReset: requote };
  });
}
export function removeShortlistRow(db: Db, userId: string, shortlistId: string, rowId: string) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const list = await ownShortlist(tx, userId, shortlistId, true);
    if (list.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    const [row] = await tx.select({ id: s.prShortlistRows.id }).from(s.prShortlistRows)
      .where(and(eq(s.prShortlistRows.id, rowId), eq(s.prShortlistRows.shortlistId, shortlistId)));
    if (!row) throw new StatusError("NOT_FOUND");
    await tx.delete(s.prConsents).where(eq(s.prConsents.rowId, rowId));
    await tx.delete(s.prShortlistRows).where(eq(s.prShortlistRows.id, rowId));
    await audit(tx, userId, "pr_shortlist.row_removed", rowId);
    return { ok: true };
  });
}

// ------------------------------------------------------------------ consent
/** The PR asks a creator on the list to share payment details with the agency.
 * Nothing is shared until the creator approves, with their own details. */
export function requestConsent(db: Db, userId: string, shortlistId: string, rowId: string) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    await ownShortlist(tx, userId, shortlistId, true);
    const [row] = await tx.select().from(s.prShortlistRows)
      .where(and(eq(s.prShortlistRows.id, rowId), eq(s.prShortlistRows.shortlistId, shortlistId))).for("update");
    if (!row) throw new StatusError("NOT_FOUND");
    if (row.consentStatus === "approved") return { ok: true, consentStatus: "approved" as const };
    await tx.insert(s.prConsents).values({ rowId, shortlistId, creatorId: row.creatorId, status: "pending" })
      .onConflictDoUpdate({ target: s.prConsents.rowId, set: { status: "pending", requestedAt: new Date(), decidedAt: null } });
    await tx.update(s.prShortlistRows).set({ consentStatus: "pending", paymentDetails: null }).where(eq(s.prShortlistRows.id, rowId));
    if (row.creatorId !== userId) await notify(tx, row.creatorId, "pr_consent.requested", rowId);
    await audit(tx, userId, "pr_consent.requested", rowId);
    return { ok: true, consentStatus: "pending" as const };
  });
}

/** Consent requests waiting on the signed-in creator, and their past decisions. */
export async function myConsents(db: Db, userId: string) {
  await requireCreator(db, userId);
  const rows = await db.select({
    consent: s.prConsents, row: s.prShortlistRows, title: s.prShortlists.title,
    agencyName: s.agencies.name, externalAgencyName: s.prShortlists.externalAgencyName,
    prName: s.users.name, campaignTitle: s.campaigns.title,
  }).from(s.prConsents)
    .innerJoin(s.prShortlistRows, eq(s.prShortlistRows.id, s.prConsents.rowId))
    .innerJoin(s.prShortlists, eq(s.prShortlists.id, s.prConsents.shortlistId))
    .innerJoin(s.users, eq(s.users.id, s.prShortlists.prUserId))
    .leftJoin(s.agencies, eq(s.agencies.id, s.prShortlists.agencyId))
    .leftJoin(s.campaigns, eq(s.campaigns.id, s.prShortlists.campaignId))
    .where(eq(s.prConsents.creatorId, userId)).orderBy(desc(s.prConsents.requestedAt)).limit(100);
  return {
    items: rows.map(({ consent, row, ...rest }) => ({
      id: consent.id, rowId: row.id, shortlistId: consent.shortlistId, status: consent.status,
      requestedAt: consent.requestedAt, decidedAt: consent.decidedAt, quotePaise: row.quotePaise,
      title: rest.title, agencyName: rest.agencyName ?? rest.externalAgencyName, prName: rest.prName,
      campaignTitle: rest.campaignTitle,
    })),
  };
}

/** Only the creator themselves decides. Approving carries their payment details
 * (UPI/bank text) as the snapshot that may be shared; declining clears any. */
export function decideConsent(db: Db, userId: string, rowId: string, decision: "approved" | "declined", paymentDetails?: string) {
  return db.transaction(async (tx) => {
    const [consent] = await tx.select().from(s.prConsents).where(eq(s.prConsents.rowId, rowId)).for("update");
    if (!consent || consent.creatorId !== userId) throw new StatusError("NOT_FOUND");
    if (consent.status !== "pending") throw new StatusError("INVALID_TRANSITION");
    const details = paymentDetails?.trim();
    if (decision === "approved" && !details) throw new StatusError("REASON_REQUIRED");
    await tx.update(s.prConsents).set({ status: decision, decidedAt: new Date() }).where(eq(s.prConsents.id, consent.id));
    await tx.update(s.prShortlistRows)
      .set({ consentStatus: decision, paymentDetails: decision === "approved" ? details! : null })
      .where(eq(s.prShortlistRows.id, rowId));
    const [list] = await tx.select({ prUserId: s.prShortlists.prUserId }).from(s.prShortlists).where(eq(s.prShortlists.id, consent.shortlistId));
    if (list && list.prUserId !== userId) await notify(tx, list.prUserId, `pr_consent.${decision}`, rowId);
    await audit(tx, userId, `pr_consent.${decision}`, rowId);
    return { ok: true, consentStatus: decision };
  });
}

// ------------------------------------------------------------ send / export
/** Sends the list to an agency on Fusio (its owner/admins are notified) or marks
 * an outside-agency list sent for WhatsApp. Payment details of creators who have
 * not consented are withheld from the agency view and the CSV alike. */
export function sendShortlist(db: Db, userId: string, shortlistId: string) {
  return db.transaction(async (tx) => {
    await requireApprovedPr(tx, userId);
    const list = await ownShortlist(tx, userId, shortlistId, true);
    if (list.status !== "draft") throw new StatusError("INVALID_TRANSITION");
    const rows = await tx.select().from(s.prShortlistRows).where(eq(s.prShortlistRows.shortlistId, shortlistId));
    if (!rows.length) throw new StatusError("NOTHING_TO_SEND");
    const outside = !list.agencyId && !!list.externalAgencyName && !!list.externalWhatsapp;
    if (!list.agencyId && !outside) throw new StatusError("SHORTLIST_AGENCY_REQUIRED");
    const [saved] = await tx.update(s.prShortlists).set({ status: "sent", sentAt: new Date(), updatedAt: new Date() })
      .where(eq(s.prShortlists.id, shortlistId)).returning();
    if (list.agencyId) {
      const managers = await tx.select({ userId: s.agencyMembers.userId }).from(s.agencyMembers)
        .where(and(eq(s.agencyMembers.agencyId, list.agencyId), inArray(s.agencyMembers.role, ["owner", "admin"])));
      for (const m of managers) if (m.userId !== userId) await notify(tx, m.userId, "pr_shortlist.sent", shortlistId);
    }
    await audit(tx, userId, "pr_shortlist.sent", shortlistId);
    const view = await shortlistView(tx, saved!, true);
    return { ...view, withheldPaymentDetails: rows.filter((r) => r.consentStatus !== "approved").length };
  });
}

/** Lists sent to an agency the caller belongs to. Drafts are never visible here. */
export async function agencyShortlists(db: Db, userId: string, agencyId?: string) {
  const memberships = await db.select({ agencyId: s.agencyMembers.agencyId }).from(s.agencyMembers)
    .where(and(eq(s.agencyMembers.userId, userId), inArray(s.agencyMembers.role, ["owner", "admin", "member", "viewer"])));
  const ids = memberships.map((m) => m.agencyId).filter((id) => !agencyId || id === agencyId);
  if (!ids.length) throw new StatusError("NOT_FOUND");
  const rows = await db.select().from(s.prShortlists)
    .where(and(inArray(s.prShortlists.agencyId, ids), eq(s.prShortlists.status, "sent")))
    .orderBy(desc(s.prShortlists.sentAt), desc(s.prShortlists.id)).limit(100);
  return { items: await Promise.all(rows.map((l) => shortlistView(db, l, true))) };
}
export async function agencyShortlist(db: Db, userId: string, shortlistId: string) {
  const [list] = await db.select().from(s.prShortlists).where(eq(s.prShortlists.id, shortlistId));
  if (!list || list.status !== "sent" || !list.agencyId) throw new StatusError("NOT_FOUND");
  const [member] = await db.select({ role: s.agencyMembers.role }).from(s.agencyMembers)
    .where(and(eq(s.agencyMembers.agencyId, list.agencyId), eq(s.agencyMembers.userId, userId)));
  if (!member) throw new StatusError("NOT_FOUND");
  return shortlistView(db, list, true);
}

/** CSV for an outside agency (WhatsApp) or any list the PR owns. The payment
 * column is filled only for creators whose consent is approved. */
export async function exportShortlistCsv(db: Db, userId: string, shortlistId: string) {
  await requireApprovedPr(db, userId);
  const list = await ownShortlist(db, userId, shortlistId);
  const view = await shortlistView(db, list, true);
  const rupees = (paise: number | null) => (paise === null ? "" : paise / 100);
  const head = ["Name", "Instagram ID", "Followers", "Area", "Niche", "Quote (INR)", "Consent", "Payment details"];
  const lines = view.rows.map((r) => [
    r.name, r.instagram, r.followers, r.area, r.niche, rupees(r.quotePaise), r.consentStatus,
    r.consentStatus === "approved" ? (r.paymentDetails ?? "") : "",
  ]);
  await audit(db, userId, "pr_shortlist.exported", shortlistId);
  return {
    csv: [head, ...lines].map((line) => line.map(cell).join(",")).join("\r\n"),
    externalAgencyName: list.externalAgencyName, externalWhatsapp: list.externalWhatsapp,
    withheldPaymentDetails: view.rows.filter((r) => r.consentStatus !== "approved").length,
    summary: view.summary,
  };
}

/** The PR's commission across all their shortlists, split by who pays it. */
export async function commissionTotals(db: Db, userId: string) {
  await requireApprovedPr(db, userId);
  const lists = await db.select().from(s.prShortlists).where(eq(s.prShortlists.prUserId, userId));
  const rows = lists.length ? await db.select().from(s.prShortlistRows)
    .where(inArray(s.prShortlistRows.shortlistId, lists.map((l) => l.id))) : [];
  const byList = lists.map((list) => ({
    shortlistId: list.id, title: list.title, status: list.status,
    ...commissionSummary(list, rows.filter((r) => r.shortlistId === list.id)),
  }));
  const sum = (key: "quotesPaise" | "commissionPaise" | "creatorPaysPaise" | "brandPaysPaise" | "creatorsReceivePaise" | "agencyTotalPaise") =>
    byList.reduce((total, l) => total + l[key], 0);
  return {
    items: byList,
    totals: {
      shortlists: byList.length, sent: byList.filter((l) => l.status === "sent").length,
      quotesPaise: sum("quotesPaise"), commissionPaise: sum("commissionPaise"),
      creatorPaysPaise: sum("creatorPaysPaise"), brandPaysPaise: sum("brandPaysPaise"),
      creatorsReceivePaise: sum("creatorsReceivePaise"), agencyTotalPaise: sum("agencyTotalPaise"),
    },
  };
}
