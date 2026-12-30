// Invoices a creator makes for a brand. No money moves through Fusio and there is no paid status.
import { and, desc, eq, inArray, max } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { FILLED, StatusError, todayIn } from "./applications.ts";
import * as s from "./schema.ts";

type Db = PgDatabase<PgQueryResultHKT>;
export type InvoiceFields = { applicationId?: string; billTo: string; description: string; amountPaise: number; gstin?: string; gstBps?: number };

async function requireCreator(db: Db, userId: string) {
  const [profile] = await db.select({ id: s.creatorProfiles.userId }).from(s.creatorProfiles).where(eq(s.creatorProfiles.userId, userId));
  if (!profile) throw new StatusError("PROFILE_REQUIRED");
}
const view = (invoice: typeof s.invoices.$inferSelect) => {
  const gstPaise = invoice.gstBps ? Math.round((invoice.amountPaise * invoice.gstBps) / 10_000) : 0;
  return { ...invoice, gstPaise, totalPaise: invoice.amountPaise + gstPaise };
};

/** The creator's invoices, and the cash work that can fill in a new one. */
export async function listInvoices(db: Db, userId: string) {
  await requireCreator(db, userId);
  const items = await db.select().from(s.invoices).where(eq(s.invoices.creatorId, userId)).orderBy(desc(s.invoices.number));
  const work = await db.select({ applicationId: s.applications.id, billTo: s.agencies.name, title: s.campaigns.title, deliverables: s.campaigns.deliverables, amountPaise: s.applications.quotePaise })
    .from(s.applications).innerJoin(s.campaigns, eq(s.campaigns.id, s.applications.campaignId)).innerJoin(s.agencies, eq(s.agencies.id, s.campaigns.agencyId))
    .where(and(eq(s.applications.creatorId, userId), inArray(s.applications.status, FILLED))).orderBy(desc(s.applications.createdAt));
  return { items: items.map(view), from: work.filter((w) => w.amountPaise > 0).map(({ title, deliverables, ...w }) => ({ ...w, title, description: [title, deliverables].filter(Boolean).join(": ").slice(0, 500) })) };
}

/** Someone else's invoice gets the same answer as a missing one. */
export async function getInvoice(db: Db, userId: string, id: string) {
  const [found] = await db.select().from(s.invoices).where(and(eq(s.invoices.id, id), eq(s.invoices.creatorId, userId)));
  if (!found) throw new StatusError("NOT_FOUND");
  return view(found);
}

export function createInvoice(db: Db, userId: string, fields: InvoiceFields) {
  return db.transaction(async (tx) => {
    // The lock gives two requests different numbers.
    const [user] = await tx.select({ name: s.users.name }).from(s.users).where(eq(s.users.id, userId)).for("update");
    await requireCreator(tx, userId);
    if (fields.gstBps && !fields.gstin) throw new StatusError("GSTIN_REQUIRED");
    if (fields.applicationId) {
      const [own] = await tx.select({ id: s.applications.id }).from(s.applications).where(and(eq(s.applications.id, fields.applicationId), eq(s.applications.creatorId, userId), inArray(s.applications.status, FILLED)));
      if (!own) throw new StatusError("NOT_FOUND");
    }
    const [last] = await tx.select({ n: max(s.invoices.number) }).from(s.invoices).where(eq(s.invoices.creatorId, userId));
    // The name is copied, so a later profile change cannot alter an invoice already sent.
    const [made] = await tx.insert(s.invoices).values({ ...fields, creatorId: userId, number: (last?.n ?? 0) + 1, fromName: user!.name, issuedOn: todayIn() }).returning();
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "invoice.created", entityId: made!.id });
    return view(made!);
  });
}

export function cancelInvoice(db: Db, userId: string, id: string) {
  return db.transaction(async (tx) => {
    const found = await getInvoice(tx, userId, id);
    if (found.cancelledAt) return { ok: true };
    await tx.update(s.invoices).set({ cancelledAt: new Date() }).where(eq(s.invoices.id, id));
    await tx.insert(s.auditLogs).values({ actorId: userId, action: "invoice.cancelled", entityId: id });
    return { ok: true };
  });
}
