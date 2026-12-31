// Money records (D6/D7). No money moves through Fusio; these are records only.
// Definitions, kept honest and labelled the same way in the UI:
// - Brand total = agency invoices to brands, before GST. GST is tax collected for the
//   government, so it is not profit. Pending in includes GST, because that is the cash due.
// - Creator fees committed = quotes from Selected onwards on campaigns this agency runs.
//   Creator fees paid = the payment record amount for Paid work (quote if no record).
// - Legacy PR expected = commission on approved legacy PR-sheet rows (pr_rows).
//   Legacy PR earned = only creators who reached Paid. Approved-PR shortlist
//   commission (pr_shortlists) is summarised in pr-role.ts, not here.
// - Profit = brand total (before GST) - creator fees paid - PR commission earned.
// - Pending out = creator quotes Selected onwards but not Paid, plus PR expected not yet earned.
// - Brand investment = agency invoices billed to the brand (including GST) plus direct
//   creator fees the brand itself marked Paid. Agency-run creator fees are never shown to
//   the brand, so margin cannot leak. There is no per-post views data, so views stay null.
import { and, asc, desc, eq, inArray, isNull, max, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { FILLED, StatusError, todayIn } from "./applications.ts";
import { commission } from "./pr.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
const MANAGERS = ["owner", "admin"] as const;
const READERS = ["owner", "admin", "member"] as const;
export type AgencyInvoiceFields = { agencyId?: string; brandId: string; campaignId?: string; billTo?: string; description: string; amountPaise: number; gstin?: string; gstBps?: number };

const view = (invoice: typeof s.agencyInvoices.$inferSelect) => {
  const gstPaise = invoice.gstBps ? Math.round((invoice.amountPaise * invoice.gstBps) / 10_000) : 0;
  return { ...invoice, gstPaise, totalPaise: invoice.amountPaise + gstPaise, status: invoice.cancelledAt ? "cancelled" : invoice.paidAt ? "paid" : "pending" };
};
const audit = (tx: Db, actorId: string, action: string, entityId: string) => tx.insert(s.auditLogs).values({ actorId, action, entityId });

/** The caller's organisation of one kind. A named id must be one they belong to. */
async function org(db: Db, userId: string, kind: "agency" | "brand", orgId: string | undefined, roles: readonly string[]) {
  const rows = await db.select({ id: s.agencies.id, name: s.agencies.name, kind: s.agencies.kind, role: s.agencyMembers.role })
    .from(s.agencyMembers).innerJoin(s.agencies, eq(s.agencies.id, s.agencyMembers.agencyId))
    .where(and(eq(s.agencyMembers.userId, userId), eq(s.agencies.kind, kind), ...(orgId ? [eq(s.agencies.id, orgId)] : [])))
    .orderBy(asc(s.agencies.name));
  const found = rows[0];
  if (!found) throw new StatusError("NOT_FOUND");
  if (!roles.includes(found.role)) throw new StatusError("FORBIDDEN");
  return found;
}

/** Campaigns this agency may invoice a brand for: it runs them for that brand owner. */
async function invoiceable(db: Db, agencyId: string) {
  const rows = await db.select({ id: s.campaigns.id, title: s.campaigns.title, brandId: s.campaigns.brandId, brandName: s.agencies.name, brandBudgetPaise: s.campaigns.brandBudgetPaise, deadline: s.campaigns.deadline })
    .from(s.campaigns).innerJoin(s.agencies, eq(s.agencies.id, s.campaigns.brandId))
    .where(and(eq(s.campaigns.agencyId, agencyId), eq(s.agencies.kind, "brand")))
    .orderBy(desc(s.campaigns.deadline));
  return rows.filter((r) => r.brandId);
}

export async function listAgencyInvoices(db: Db, userId: string, agencyId?: string) {
  const agency = await org(db, userId, "agency", agencyId, MANAGERS);
  const items = await db.select().from(s.agencyInvoices).where(eq(s.agencyInvoices.agencyId, agency.id)).orderBy(desc(s.agencyInvoices.number));
  return { agency: { id: agency.id, name: agency.name }, items: items.map(view), campaigns: await invoiceable(db, agency.id) };
}

export function createAgencyInvoice(db: Db, userId: string, fields: AgencyInvoiceFields) {
  return db.transaction(async (tx) => {
    const agency = await org(tx, userId, "agency", fields.agencyId, MANAGERS);
    // Locking the agency row gives two requests different numbers.
    await tx.select({ id: s.agencies.id }).from(s.agencies).where(eq(s.agencies.id, agency.id)).for("update");
    if (fields.gstBps && !fields.gstin) throw new StatusError("GSTIN_REQUIRED");
    const [brand] = await tx.select({ id: s.agencies.id, name: s.agencies.name, kind: s.agencies.kind }).from(s.agencies).where(eq(s.agencies.id, fields.brandId));
    if (!brand || brand.kind !== "brand") throw new StatusError("NOT_FOUND");
    if (fields.campaignId) {
      const [campaign] = await tx.select().from(s.campaigns).where(eq(s.campaigns.id, fields.campaignId));
      const runs = campaign && campaign.agencyId === agency.id && campaign.brandId === brand.id;
      const accepted = campaign && campaign.assignedAgencyId === agency.id && campaign.assignmentStatus === "accepted" && campaign.brandId === brand.id;
      if (!runs && !accepted) throw new StatusError("NOT_FOUND");
    }
    const [last] = await tx.select({ n: max(s.agencyInvoices.number) }).from(s.agencyInvoices).where(eq(s.agencyInvoices.agencyId, agency.id));
    const [made] = await tx.insert(s.agencyInvoices).values({
      brandId: fields.brandId, campaignId: fields.campaignId, description: fields.description,
      amountPaise: fields.amountPaise, gstin: fields.gstin, gstBps: fields.gstBps,
      agencyId: agency.id, number: (last?.n ?? 0) + 1,
      fromName: agency.name, billTo: fields.billTo?.trim() || brand.name, issuedOn: todayIn(),
    }).returning();
    await audit(tx, userId, "agency_invoice.created", made!.id);
    return view(made!);
  });
}

async function ownInvoice(db: Db, userId: string, id: string) {
  const [invoice] = await db.select().from(s.agencyInvoices).where(eq(s.agencyInvoices.id, id));
  if (!invoice) throw new StatusError("NOT_FOUND");
  await org(db, userId, "agency", invoice.agencyId, MANAGERS);
  return invoice;
}

export function cancelAgencyInvoice(db: Db, userId: string, id: string) {
  return db.transaction(async (tx) => {
    const invoice = await ownInvoice(tx, userId, id);
    if (invoice.cancelledAt) return { ok: true };
    if (invoice.paidAt) throw new StatusError("INVALID_TRANSITION");
    await tx.update(s.agencyInvoices).set({ cancelledAt: new Date() }).where(eq(s.agencyInvoices.id, id));
    await audit(tx, userId, "agency_invoice.cancelled", id);
    return { ok: true };
  });
}

export function markAgencyInvoicePaid(db: Db, userId: string, id: string) {
  return db.transaction(async (tx) => {
    const invoice = await ownInvoice(tx, userId, id);
    if (invoice.cancelledAt) throw new StatusError("INVALID_TRANSITION");
    if (!invoice.paidAt) {
      await tx.update(s.agencyInvoices).set({ paidAt: new Date() }).where(eq(s.agencyInvoices.id, id));
      await audit(tx, userId, "agency_invoice.paid", id);
    }
    const [after] = await tx.select().from(s.agencyInvoices).where(eq(s.agencyInvoices.id, id));
    return view(after!);
  });
}

/** Creator and legacy PR-sheet money for campaigns this agency runs. */
async function outgoings(db: Db, agencyId: string) {
  const apps = await db.select({ id: s.applications.id, campaignId: s.applications.campaignId, creatorId: s.applications.creatorId, quotePaise: s.applications.quotePaise, status: s.applications.status, paidAmountPaise: s.payments.amountPaise, paidAt: s.payments.paidAt })
    .from(s.applications).innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId))
    .leftJoin(s.payments, eq(s.payments.applicationId, s.applications.id))
    .where(and(eq(s.campaigns.agencyId, agencyId), inArray(s.applications.status, FILLED)));
  const campaignIds = [...new Set(apps.map((a) => a.campaignId))];
  // Latest legacy PR terms per campaign, so a replaced PR cannot double-count the same rows.
  const assignments = campaignIds.length ? await db.select().from(s.prAssignments).where(inArray(s.prAssignments.campaignId, campaignIds)).orderBy(desc(s.prAssignments.createdAt)) : [];
  const bpsBy = new Map<string, number>();
  for (const a of assignments) if (!bpsBy.has(a.campaignId)) bpsBy.set(a.campaignId, a.commissionBps);
  const rows = campaignIds.length ? await db.select().from(s.prRows).where(and(inArray(s.prRows.campaignId, campaignIds), eq(s.prRows.decision, "approved"))) : [];
  const paidApp = (campaignId: string, creatorId: string | null) => apps.find((a) => a.campaignId === campaignId && a.creatorId === creatorId && a.status === "Paid");
  let prExpectedPaise = 0, prEarnedPaise = 0;
  const prEarnedByMonth = new Map<string, number>();
  for (const row of rows) {
    const fee = commission(row.quotePaise ?? 0, bpsBy.get(row.campaignId) ?? 0);
    prExpectedPaise += fee;
    const paid = paidApp(row.campaignId, row.creatorId);
    if (paid) {
      prEarnedPaise += fee;
      if (paid.paidAt) { const m = monthOf(paid.paidAt); prEarnedByMonth.set(m, (prEarnedByMonth.get(m) ?? 0) + fee); }
    }
  }
  return { apps, prExpectedPaise, prEarnedPaise, prEarnedByMonth };
}

const monthOf = (when: Date | string) => (typeof when === "string" ? when.slice(0, 7) : todayIn(when).slice(0, 7));
function lastMonths(count: number) {
  const [year, month] = todayIn().split("-").map(Number);
  return Array.from({ length: count }, (_, i) => {
    const at = new Date(Date.UTC(year!, month! - count + i, 1));
    return at.toISOString().slice(0, 7);
  });
}

export async function agencyFinance(db: Db, userId: string, agencyId?: string) {
  const agency = await org(db, userId, "agency", agencyId, MANAGERS);
  const invoices = (await db.select().from(s.agencyInvoices).where(eq(s.agencyInvoices.agencyId, agency.id))).filter((i) => !i.cancelledAt).map(view);
  const { apps, prExpectedPaise, prEarnedPaise, prEarnedByMonth } = await outgoings(db, agency.id);
  const brandTotalPaise = invoices.reduce((sum, i) => sum + i.amountPaise, 0);
  const brandInvoicedTotalPaise = invoices.reduce((sum, i) => sum + i.totalPaise, 0);
  const pendingInPaise = invoices.filter((i) => !i.paidAt).reduce((sum, i) => sum + i.totalPaise, 0);
  const creatorCommittedPaise = apps.reduce((sum, a) => sum + a.quotePaise, 0);
  const creatorPaidPaise = apps.filter((a) => a.status === "Paid").reduce((sum, a) => sum + (a.paidAmountPaise ?? a.quotePaise), 0);
  const creatorPendingPaise = apps.filter((a) => a.status !== "Paid").reduce((sum, a) => sum + a.quotePaise, 0);
  const monthly = lastMonths(6).map((month) => {
    const invoicedPaise = invoices.filter((i) => monthOf(i.issuedOn) === month).reduce((sum, i) => sum + i.amountPaise, 0);
    const paidPaise = apps.filter((a) => a.paidAt && monthOf(a.paidAt) === month).reduce((sum, a) => sum + (a.paidAmountPaise ?? a.quotePaise), 0);
    const prPaise = prEarnedByMonth.get(month) ?? 0;
    return { month, invoicedPaise, creatorPaidPaise: paidPaise, prEarnedPaise: prPaise, profitPaise: invoicedPaise - paidPaise - prPaise };
  });
  return {
    agency: { id: agency.id, name: agency.name },
    brandTotalPaise, brandInvoicedTotalPaise, pendingInPaise,
    creatorCommittedPaise, creatorPaidPaise, creatorPendingPaise,
    prExpectedPaise, prEarnedPaise,
    profitPaise: brandTotalPaise - creatorPaidPaise - prEarnedPaise,
    pendingOutPaise: creatorPendingPaise + Math.max(prExpectedPaise - prEarnedPaise, 0),
    monthly,
    definitions: "Brand total and profit are before GST. Pending in includes GST. Creator fees count from Selected; paid fees use the payment record. PR commission is earned only when the creator is Paid. Monthly profit uses invoice month minus creator and PR money paid that month.",
  };
}

export async function brandGrowth(db: Db, userId: string, brandId?: string) {
  const brand = await org(db, userId, "brand", brandId, READERS);
  const campaigns = await db.select({ id: s.campaigns.id, agencyId: s.campaigns.agencyId }).from(s.campaigns)
    .where(or(eq(s.campaigns.brandId, brand.id), and(eq(s.campaigns.agencyId, brand.id), isNull(s.campaigns.brandId))));
  const ids = campaigns.map((c) => c.id);
  const directIds = campaigns.filter((c) => c.agencyId === brand.id).map((c) => c.id);
  const invoices = (await db.select().from(s.agencyInvoices).where(eq(s.agencyInvoices.brandId, brand.id))).filter((i) => !i.cancelledAt).map(view);
  const apps = ids.length ? await db.select({ id: s.applications.id, campaignId: s.applications.campaignId, creatorId: s.applications.creatorId, quotePaise: s.applications.quotePaise, status: s.applications.status, postedAt: s.applications.postedAt, verifiedAt: s.applications.verifiedAt, liveAt: s.deliverables.liveAt })
    .from(s.applications).leftJoin(s.deliverables, eq(s.deliverables.applicationId, s.applications.id))
    .where(inArray(s.applications.campaignId, ids)) : [];
  const byApp = new Map<string, (typeof apps)[number] & { live: boolean }>();
  for (const a of apps) {
    const seen = byApp.get(a.id);
    if (seen) seen.live = seen.live || !!a.liveAt;
    else byApp.set(a.id, { ...a, live: !!a.liveAt });
  }
  const work = [...byApp.values()];
  const selected = work.filter((a) => FILLED.includes(a.status as typeof FILLED[number]));
  const posts = work.filter((a) => a.postedAt || a.verifiedAt || a.live || a.status === "Paid").length;
  const directPaidPaise = selected.filter((a) => a.status === "Paid" && directIds.includes(a.campaignId)).reduce((sum, a) => sum + a.quotePaise, 0);
  const investmentPaise = invoices.reduce((sum, i) => sum + i.totalPaise, 0) + directPaidPaise;
  return {
    brand: { id: brand.id, name: brand.name },
    investmentPaise,
    campaigns: campaigns.length,
    posts,
    creators: new Set(selected.map((a) => a.creatorId)).size,
    costPerPostPaise: posts ? Math.round(investmentPaise / posts) : null,
    // No per-post views are stored, so this stays honestly empty rather than estimated.
    views: null as number | null,
    costPerViewPaise: null as number | null,
    viewsNote: "Views appear when Instagram data is connected.",
    definitions: "Investment is agency invoices billed to you, including GST, plus creator fees you paid directly. Posts count work marked Posted, Verified or Paid. Creators count people Selected or further.",
  };
}
