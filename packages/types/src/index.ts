// Request contracts shared by the API and, later, the web app. Money is integer paise.
import { z } from "zod";
export * from "./steps.js";

const paise = z.number().int().positive().max(2_147_483_647);
// Barter work has no cash, so zero is allowed here.
const cash = z.number().int().min(0).max(2_147_483_647);
const text = (max: number) => z.string().trim().min(1).max(max);

export const idSchema = z.uuid();
export const pageQuery = z.object({ cursor: z.uuid().optional(), limit: z.coerce.number().int().min(1).max(50).default(20) });
export const campaignQuery = pageQuery.extend({ area: text(80).optional() });

const campaignFields = z.strictObject({
  title: text(120),
  area: text(80),
  // Zero only for barter, which the service checks against the pay type.
  minPaise: cash,
  maxPaise: cash,
  payType: z.enum(["paid", "barter", "mixed"]).optional(),
  barter: z.string().trim().max(300).optional(),
  spots: z.number().int().min(1).max(1000),
  deadline: z.iso.date(),
  category: text(40).optional(),
  deliverables: z.string().trim().max(200).optional(),
  minFollowers: z.number().int().min(0).max(1_000_000_000).optional(),
  maxFollowers: z.number().int().min(1).max(1_000_000_000).nullable().optional(),
  description: z.string().trim().max(2000).optional(),
  city: z.string().trim().max(80).optional(),
  visitOn: z.iso.date().nullable().optional(),
  postBy: z.iso.date().nullable().optional(),
  submitBy: z.iso.date().nullable().optional(),
  usageRights: z.string().trim().max(500).optional(),
  payWithinDays: z.number().int().min(0).max(180).nullable().optional(),
  prOn: z.boolean().optional(),
  circleIds: z.array(z.uuid()).max(3).optional(),
});
const dateOrder = (c: { visitOn?: string | null; postBy?: string | null }) => !c.visitOn || !c.postBy || c.postBy >= c.visitOn;
const dateError = { path: ["postBy"], message: "The posting date cannot be before the visit date" };
// Content is made after any visit and sent before it is posted.
const submitOrder = (c: { visitOn?: string | null; submitBy?: string | null; postBy?: string | null }) => !c.submitBy || ((!c.visitOn || c.submitBy >= c.visitOn) && (!c.postBy || c.submitBy <= c.postBy));
const submitError = { path: ["submitBy"], message: "Submit-by must be on or after the visit date and on or before the posting date" };
const followerRange = (c: { minFollowers?: number; maxFollowers?: number | null }) => c.maxFollowers == null || c.maxFollowers >= (c.minFollowers ?? 0);
const rangeError = { path: ["maxFollowers"], message: "Maximum followers must be at least the minimum" };
export const campaignInput = campaignFields.refine((c) => c.maxPaise >= c.minPaise, { path: ["maxPaise"], message: "maxPaise must be at least minPaise" }).refine(followerRange, rangeError).refine(dateOrder, dateError).refine(submitOrder, submitError);
export const campaignPatch = campaignFields.partial().refine((c) => Object.keys(c).length > 0, { message: "Send at least one field" }).refine(followerRange, rangeError).refine(dateOrder, dateError).refine(submitOrder, submitError);

export const applyInput = z.strictObject({ quotePaise: cash, availableOn: z.iso.date().optional(), message: z.string().trim().max(500).optional(), deliveryDays: z.number().int().min(1).max(90).optional(), acceptedTerms: z.boolean().optional() });
export const statusInput = z.strictObject({
  status: z.enum(["Shortlisted", "Selected", "Rejected", "Cancelled"]),
  reason: text(500).optional(),
});

export type CampaignInput = z.infer<typeof campaignInput>;
export type CampaignPatch = z.infer<typeof campaignPatch>;
export type ApplyInput = z.infer<typeof applyInput>;
export type StatusInput = z.infer<typeof statusInput>;
export const contentInput = z.strictObject({ url: z.url({ protocol: /^https$/ }).max(500) });
export const postedInput = z.strictObject({ liveUrl: z.url({ protocol: /^https$/ }).max(500).optional() });
export const reviewInput = z.strictObject({ verdict: z.enum(["approved", "changes_requested"]), note: z.string().trim().max(500).optional() });
const rate = paise.nullable().optional();
// No spaces or line breaks: the links are stored one per line.
const link = z.url({ protocol: /^https$/ }).max(300).regex(/^\S+$/, "Remove spaces from the link");
export const photoInput = (maxBytes: number) => z.strictObject({ size: z.number().int().min(1).max(maxBytes) });
export const profileInput = z.strictObject({
  bio: z.string().trim().max(300).optional(),
  languages: z.string().trim().max(100).optional(),
  portfolio: z.array(link).max(5).optional(),
  reelPaise: rate, storyPaise: rate, postPaise: rate,
  name: text(80),
  area: text(80),
  niche: text(40),
  followers: z.number().int().min(0).max(1_000_000_000),
  avgViews: z.number().int().min(0).max(1_000_000_000).nullable().optional(),
  engagementRate: z.number().min(0).max(100).nullable().optional(),
  // A pasted profile link or a leading @ is reduced to the username.
  instagram: z.string().trim()
    .transform((v) => v.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, ""))
    .pipe(z.string().regex(/^[A-Za-z0-9._]{1,30}$/, "Enter your Instagram username"))
    .optional(),
  // Spaces and hyphens are accepted and removed.
  phone: z.string().transform((v) => v.replace(/[\s-]/g, "")).pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter 10 to 15 digits")),
});
export type ProfileInput = z.infer<typeof profileInput>;
export const postInput = z.strictObject({ type: z.enum(["discussion", "announcement", "question", "selected"]), body: text(1000) });
export const circleInput = z.strictObject({ name: z.string().trim().toLowerCase().regex(/^#?[a-z0-9]{3,40}$/, "Use 3 to 40 letters and numbers, without spaces"), description: text(200), city: z.string().trim().max(80).optional() });
export const commentInput = z.strictObject({ body: text(1000) });
export const reportInput = z.strictObject({ reason: text(500) });
export const featureInput = z.strictObject({ featured: z.boolean() });
export const moderateInput = z.strictObject({ pinned: z.boolean().optional(), removed: z.literal(true).optional() }).refine((v) => v.pinned !== undefined || v.removed, { message: "Send pinned or removed" });
export const agencyInput = z.strictObject({ name: text(80), area: text(80).optional(), phone: text(20).optional(), kind: z.enum(["agency", "brand"]).optional() });
export const agencyProfileInput = z.strictObject({
  about: z.string().trim().max(500),
  website: z.union([z.literal(""), link]),
  category: z.string().trim().max(80).optional(),
  // Last four characters only. A full PAN is refused by the length check.
  panLast4: z.string().trim().regex(/^[A-Za-z0-9]{4}$/, "Enter only the last 4 characters of the PAN").nullable().optional(),
  proofFileKey: z.string().trim().max(300).regex(/^[A-Za-z0-9/_.-]+$/, "Invalid proof file").nullable().optional(),
});
export const proofInput = z.strictObject({ size: z.number().int().min(1).max(5_000_000), contentType: z.enum(["application/pdf", "image/jpeg", "image/png"]) });
export const proofConfirmInput = z.strictObject({ contentType: z.enum(["application/pdf", "image/jpeg", "image/png"]) });
export const rejectAgencyInput = z.strictObject({ reason: text(500) });
export const panSeenInput = z.strictObject({ seen: z.boolean() });
export const planInput = z.strictObject({ plan: z.enum(["free", "paid"]) });
export const assignAgencyInput = z.strictObject({ agencyId: z.uuid(), brandBudgetPaise: cash.nullable().optional() });
export const assignmentRespondInput = z.strictObject({ accept: z.boolean() });
export const resolveInput = z.strictObject({ remove: z.boolean() });
export const voteInput = z.strictObject({ value: z.union([z.literal(-1), z.literal(0), z.literal(1)]) });
export const acceptInput = z.strictObject({ accepted: z.boolean() });
export const ratingInput = z.strictObject({ rating: z.number().int().min(1).max(5), comment: z.string().trim().max(500).optional() });

export const inviteInput = z.strictObject({ role: z.enum(["admin", "member", "viewer"]) });
export const joinInput = z.strictObject({ token: z.string().min(20).max(100) });

export const adminListQuery = pageQuery.extend({ q: z.string().trim().max(80).optional() });
export const optionInput = z.strictObject({ kind: z.enum(["category", "city"]), name: text(40).refine((n) => n.toLowerCase() !== "other", "Other is always there") });
export const limitInput = z.strictObject({ kind: z.enum(["creator", "agency"]), max: z.number().int().min(0).max(1_000_000) });
export const instagramDecision = z.strictObject({ handle: z.string().min(1).max(30), approve: z.boolean(), followers: z.number().int().min(0).optional() });

// Only the browser makers' push services, so the server cannot be told to call any other address.
export const pushDevice = z.object({
  endpoint: z.url().max(1000).refine((u) => /^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\//.test(u)),
  p256dh: z.string().min(1).max(200),
  auth: z.string().min(1).max(100),
});

// Legacy agency-invited PR sheet (pr_assignments/pr_rows), kept for existing invites.
export const instagramId = z.string().trim()
  .transform((v) => v.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, ""))
  .pipe(z.string().regex(/^[A-Za-z0-9._]{1,30}$/, "Enter the Instagram username"));
const prCount = z.number().int().min(0).max(1_000_000_000).nullable().optional();
const prDetails = {
  name: text(80).optional(),
  link: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(300)]).optional(),
  followers: prCount, avgViews: prCount,
  niche: z.string().trim().max(40).optional(),
  area: z.string().trim().max(80).optional(),
  quotePaise: cash.nullable().optional(),
  notes: z.string().trim().max(500).optional(),
};
export const prToggle = z.strictObject({ on: z.boolean() });
export const prTerms = z.strictObject({ commissionBps: z.number().int().min(0).max(10_000), budgetPaise: cash });
export const prRowInput = z.strictObject({ ...prDetails, instagram: instagramId, creatorId: z.uuid().optional() });
export const prRowPatch = z.strictObject(prDetails).refine((v) => Object.keys(v).length > 0, { message: "Send at least one field" });
export const prReview = z.strictObject({ decision: z.enum(["approved", "rejected"]).optional(), comment: z.string().trim().max(500).optional(), quotePaise: cash.optional() }).refine((v) => v.decision || v.comment !== undefined, { message: "Send a decision or a comment" });
export const prLookup = z.object({ instagram: instagramId });

// GST can be added only with a GSTIN. The format is checked, not whether it is registered.
export const invoiceInput = z.strictObject({
  applicationId: z.uuid().optional(),
  billTo: text(200),
  description: text(500),
  amountPaise: paise,
  gstin: z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter the 15 character GSTIN").optional(),
  gstBps: z.number().int().min(1).max(4000).optional(),
}).refine((v) => v.gstBps === undefined || v.gstin !== undefined, { path: ["gstin"], message: "Enter your GSTIN to add GST" });
export const kitCode = z.string().regex(/^[A-Za-z0-9_-]{16}$/);

export const agencyInvoiceInput = z.strictObject({
  agencyId: z.uuid().optional(),
  brandId: z.uuid(),
  campaignId: z.uuid().optional(),
  billTo: text(200).optional(),
  description: text(500),
  amountPaise: paise,
  gstin: z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter the 15 character GSTIN").optional(),
  gstBps: z.number().int().min(1).max(4000).optional(),
}).refine((v) => v.gstBps === undefined || v.gstin !== undefined, { path: ["gstin"], message: "Enter your GSTIN to add GST" });
export type AgencyInvoiceInput = z.infer<typeof agencyInvoiceInput>;

// Approved-PR role: a creator on the same login. PR campaigns are circle-only.
const whatsapp = z.string().transform((v) => v.replace(/[\s-]/g, "")).pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter 10 to 15 digits"));
export const prRoleRequestInput = z.strictObject({
  justification: text(1000),
  agenciesWorked: text(1000),
  whatsapp,
});
export const prRoleReviewInput = z.strictObject({
  decision: z.enum(["approved", "rejected"]),
  reason: text(500).optional(),
}).refine((v) => v.decision !== "rejected" || !!v.reason, { path: ["reason"], message: "Give a reason for rejecting" });
export const prRoleListQuery = z.object({ status: z.enum(["pending", "approved", "rejected"]).default("pending") });
// circleId is required: a PR campaign can only be posted inside a circle.
export const prCampaignInput = campaignFields.omit({ prOn: true, circleIds: true }).extend({ circleId: z.uuid() })
  .refine((c) => c.maxPaise >= c.minPaise, { path: ["maxPaise"], message: "maxPaise must be at least minPaise" })
  .refine(followerRange, rangeError).refine(dateOrder, dateError).refine(submitOrder, submitError);
export const prCampaignPatch = campaignFields.omit({ prOn: true, circleIds: true }).partial().extend({ circleId: z.uuid().optional() })
  .refine((c) => Object.keys(c).length > 0, { message: "Send at least one field" })
  .refine(followerRange, rangeError).refine(dateOrder, dateError).refine(submitOrder, submitError);
const shortlistFields = {
  title: z.string().trim().max(120).optional(),
  campaignId: z.uuid().nullable().optional(),
  agencyId: z.uuid().nullable().optional(),
  externalAgencyName: z.string().trim().max(120).nullable().optional(),
  externalWhatsapp: whatsapp.nullable().optional(),
  commissionPayer: z.enum(["creator", "brand"]).optional(),
  commissionBps: z.number().int().min(0).max(10_000).nullable().optional(),
  commissionAmountPaise: cash.nullable().optional(),
};
export const prShortlistInput = z.strictObject(shortlistFields)
  .refine((v) => !(v.agencyId && v.externalAgencyName), { path: ["externalAgencyName"], message: "Choose an agency on Fusio or an outside agency, not both" });
export const prShortlistPatch = z.strictObject(shortlistFields)
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field" })
  .refine((v) => !(v.agencyId && v.externalAgencyName), { path: ["externalAgencyName"], message: "Choose an agency on Fusio or an outside agency, not both" });
// No paymentDetails here: only the creator supplies those, when approving consent.
export const prShortlistRowInput = z.strictObject({
  creatorId: z.uuid().optional(),
  instagram: z.string().trim().transform((v) => v.replace(/^@/, "")).pipe(z.string().regex(/^[A-Za-z0-9._]{1,30}$/, "Enter the Instagram username")).optional(),
  quotePaise: cash.nullable().optional(),
}).refine((v) => !v.creatorId !== !v.instagram, { path: ["instagram"], message: "Enter the Instagram username" });
export const prShortlistRowPatch = z.strictObject({ quotePaise: cash.nullable() });
export const prConsentDecisionInput = z.strictObject({
  decision: z.enum(["approved", "declined"]),
  paymentDetails: text(500).optional(),
}).refine((v) => v.decision !== "approved" || !!v.paymentDetails, { path: ["paymentDetails"], message: "Add your UPI or bank details to approve sharing them" });
