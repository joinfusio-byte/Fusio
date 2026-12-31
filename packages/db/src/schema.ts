import { sql } from "drizzle-orm";
import { real, boolean, check, foreignKey, date, integer, smallint, pgEnum, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, index, uuid } from "drizzle-orm/pg-core";

export const agencyRole = pgEnum("agency_role", ["owner", "admin", "member", "viewer"]);
export const campaignStatus = pgEnum("campaign_status", ["draft", "published", "closed", "paused"]);
export const applicationStatus = pgEnum("application_status", ["Applied", "Shortlisted", "Selected", "Content Submitted", "Approved", "Paid", "Rejected", "Withdrawn", "Closed", "Cancelled"]);

const id = () => uuid().primaryKey().defaultRandom();
const created = () => timestamp({ withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", { id: id(), name: text().notNull(), createdAt: created(), deletedAt: timestamp("deleted_at", { withTimezone: true }), suspendedAt: timestamp("suspended_at", { withTimezone: true }) });
// Kept apart from users so that row rules can protect contact details.
export const userContacts = pgTable("user_contacts", { userId: uuid("user_id").primaryKey().references(() => users.id), phone: text().notNull() });
export const creatorProfiles = pgTable("creator_profiles", { userId: uuid("user_id").primaryKey().references(() => users.id), area: text().notNull(), niche: text().notNull(), followers: integer().notNull(), instagram: text().notNull().default(""), bio: text().notNull().default(""), portfolio: text().notNull().default(""), languages: text().notNull().default(""), photoAt: timestamp("photo_at", { withTimezone: true }), avgViews: integer("avg_views"), engagementRate: real("engagement_rate"), reelPaise: integer("reel_paise"), storyPaise: integer("story_paise"), postPaise: integer("post_paise"), igRequested: text("ig_requested"), igVerified: text("ig_verified"), igFollowers: integer("ig_followers"), igCheckedAt: timestamp("ig_checked_at", { withTimezone: true }),
  // Media kit link. Empty means the public page is off.
  kitCode: text("kit_code").unique(),
  // Set while the figures on the profile come from the official Instagram connection.
  igSyncedAt: timestamp("ig_synced_at", { withTimezone: true }) });
// Server only: no read rules grant this table, and the token is stored encrypted.
export const instagramLinks = pgTable("instagram_links", { userId: uuid("user_id").primaryKey().references(() => creatorProfiles.userId), igId: text("ig_id").notNull().unique(), username: text().notNull(), tokenEnc: text("token_enc").notNull(), tokenExpiresAt: timestamp("token_expires_at", { withTimezone: true }), connectedAt: timestamp("connected_at", { withTimezone: true }).notNull().defaultNow(), needsReconnect: boolean("needs_reconnect").notNull().default(false) });
// Organisations: kind is "brand" or "agency". Approval gates publishing; verifiedAt is kept in step for older reads.
export const agencies = pgTable("agencies", { kind: text({ enum: ["agency", "brand"] }).notNull().default("agency"), logoAt: timestamp("logo_at", { withTimezone: true }), id: id(), name: text().notNull(), verifiedAt: timestamp("verified_at", { withTimezone: true }), about: text().notNull().default(""), website: text().notNull().default(""),
  category: text().notNull().default(""),
  approvalStatus: text("approval_status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  // Private proof file in object storage. The key never goes to creators or the public.
  proofFileKey: text("proof_file_key"), proofUploadedAt: timestamp("proof_uploaded_at", { withTimezone: true }),
  // Last four characters only, never the full PAN.
  panLast4: text("pan_last4"), panSeenAt: timestamp("pan_seen_at", { withTimezone: true }), panSeenBy: uuid("pan_seen_by").references(() => users.id),
  plan: text({ enum: ["free", "paid"] }).notNull().default("free"), planUpdatedAt: timestamp("plan_updated_at", { withTimezone: true }),
}, () => [check("agencies_kind_check", sql`"agencies"."kind" in ('agency', 'brand')`), check("agencies_approval_check", sql`"agencies"."approval_status" in ('pending', 'approved', 'rejected')`), check("agencies_plan_check", sql`"agencies"."plan" in ('free', 'paid')`), check("agencies_pan_last4_check", sql`"agencies"."pan_last4" is null or char_length("agencies"."pan_last4") = 4`)]);
export const agencyMembers = pgTable("agency_members", {
  agencyId: uuid("agency_id").notNull().references(() => agencies.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  role: agencyRole().notNull(),
}, (t) => [primaryKey({ columns: [t.agencyId, t.userId] })]);
export const campaigns = pgTable("campaigns", { prOn: boolean("pr_on").notNull().default(false), coverAt: timestamp("cover_at", { withTimezone: true }),
  city: text().notNull().default(""),
  payType: text("pay_type", { enum: ["paid", "barter", "mixed"] }).notNull().default("paid"),
  barter: text().notNull().default(""),
  usageRights: text("usage_rights").notNull().default(""),
  payWithinDays: integer("pay_within_days"),
  visitOn: date("visit_on"),
  postBy: date("post_by"),
  submitBy: date("submit_by"),
  // Set while an admin features the campaign. It then comes first on Home.
  featuredAt: timestamp("featured_at", { withTimezone: true }),
  // Set when an admin takes a campaign down. The status is then closed.
  removedAt: timestamp("removed_at", { withTimezone: true }),
  id: id(),
  // Exactly one runner: an agency/brand (agencyId) or an approved PR creator (prOwnerId).
  // PR campaigns are circle-only, never public: see the checks below and pr-role.ts.
  agencyId: uuid("agency_id").references(() => agencies.id),
  prOwnerId: uuid("pr_owner_id").references(() => users.id),
  visibility: text({ enum: ["public", "circle"] }).notNull().default("public"),
  title: text().notNull(),
  area: text().notNull(),
  minPaise: integer("min_paise").notNull(),
  maxPaise: integer("max_paise").notNull(),
  spots: integer().notNull(),
  deadline: date().notNull(),
  status: campaignStatus().notNull().default("draft"),
  category: text().notNull().default("Other"),
  deliverables: text().notNull().default(""),
  minFollowers: integer("min_followers").notNull().default(0),
  maxFollowers: integer("max_followers"),
  description: text().notNull().default(""),
  // Brand owner and assigned agency. agencyId stays the runner: the brand until an agency accepts.
  brandId: uuid("brand_id").references(() => agencies.id),
  assignedAgencyId: uuid("assigned_agency_id").references(() => agencies.id),
  assignmentStatus: text("assignment_status", { enum: ["none", "pending", "accepted", "declined"] }).notNull().default("none"),
  assignmentRespondedAt: timestamp("assignment_responded_at", { withTimezone: true }),
  // What the brand pays the agency. Only the assigned agency and admins may read it; never the brand or creators.
  brandBudgetPaise: integer("brand_budget_paise"),
}, (t) => [check("campaigns_assignment_check", sql`"campaigns"."assignment_status" in ('none', 'pending', 'accepted', 'declined')`), check("campaigns_brand_budget_check", sql`"campaigns"."brand_budget_paise" is null or "campaigns"."brand_budget_paise" >= 0`), check("pay_range", sql`case when ${t.payType} = 'barter' then ${t.minPaise} = 0 and ${t.maxPaise} = 0 else ${t.minPaise} > 0 and ${t.maxPaise} >= ${t.minPaise} end`), check("pay_type_known", sql`${t.payType} in ('paid', 'barter', 'mixed')`), check("spots_positive", sql`${t.spots} > 0`), check("campaigns_one_runner", sql`(${t.agencyId} is not null) <> (${t.prOwnerId} is not null)`), check("campaigns_pr_circle_only", sql`${t.prOwnerId} is null or ${t.visibility} = 'circle'`), check("campaigns_visibility", sql`${t.visibility} in ('public', 'circle') and (${t.visibility} = 'public' or ${t.prOwnerId} is not null)`), index("campaigns_status_deadline").on(t.status, t.deadline)]);
export const applications = pgTable("applications", {
  deliveryDays: integer("delivery_days"),
  termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }),
  // Eight-step flow: the runner marks Posted, then Verified. Paid stays in payments.
  postedAt: timestamp("posted_at", { withTimezone: true }), postedBy: uuid("posted_by").references(() => users.id),
  verifiedAt: timestamp("verified_at", { withTimezone: true }), verifiedBy: uuid("verified_by").references(() => users.id),
  id: id(),
  campaignId: uuid("campaign_id").notNull().references(() => campaigns.id),
  creatorId: uuid("creator_id").notNull().references(() => creatorProfiles.userId),
  quotePaise: integer("quote_paise").notNull(),
  status: applicationStatus().notNull().default("Applied"),
  availableOn: date("available_on"),
  message: text(),
  createdAt: created(),
}, (t) => [
  check("quote_not_negative", sql`${t.quotePaise} >= 0`),
  uniqueIndex("one_active_application").on(t.campaignId, t.creatorId).where(sql`${t.status} not in ('Rejected','Withdrawn','Closed','Cancelled')`),
]);

export const applicationStatusHistory = pgTable("application_status_history", {
  id: id(),
  applicationId: uuid("application_id").notNull().references(() => applications.id),
  fromStatus: applicationStatus("from_status").notNull(),
  toStatus: applicationStatus("to_status").notNull(),
  actorId: uuid("actor_id").notNull().references(() => users.id),
  reason: text(),
  createdAt: created(),
}, (t) => [index("history_application").on(t.applicationId, t.createdAt)]);
export const auditLogs = pgTable("audit_logs", { id: id(), actorId: uuid("actor_id").notNull().references(() => users.id), action: text().notNull(), entityId: uuid("entity_id").notNull(), createdAt: created() });

const userRef = (name: string) => uuid(name).notNull().references(() => users.id);
const campaignRef = () => uuid("campaign_id").notNull().references(() => campaigns.id);
const applicationRef = () => uuid("application_id").notNull().references(() => applications.id);

export const postType = pgEnum("post_type", ["discussion", "announcement", "question", "selected"]);
export const campaignMembers = pgTable("campaign_members", { campaignId: campaignRef(), userId: userRef("user_id"), joinedAt: created() }, (t) => [primaryKey({ columns: [t.campaignId, t.userId] })]);
// Hashtag communities anyone can join. Their posts live in community_posts.
export const circles = pgTable("circles", { id: id(), slug: text().notNull().unique(), name: text().notNull(), city: text(), description: text().notNull().default(""), removedAt: timestamp("removed_at", { withTimezone: true }), createdAt: created() });
export const circleMembers = pgTable("circle_members", { circleId: uuid("circle_id").notNull().references(() => circles.id), userId: userRef("user_id"), joinedAt: created() }, (t) => [primaryKey({ columns: [t.circleId, t.userId] })]);
export const campaignCircles = pgTable("campaign_circles", { campaignId: campaignRef(), circleId: uuid("circle_id").notNull().references(() => circles.id) }, (t) => [primaryKey({ columns: [t.campaignId, t.circleId] })]);
export const communityPosts = pgTable("community_posts", { id: id(), campaignId: uuid("campaign_id").references(() => campaigns.id), circleId: uuid("circle_id").references(() => circles.id), authorId: userRef("author_id"), type: postType().notNull(), body: text().notNull(), pinned: boolean().notNull().default(false), removedAt: timestamp("removed_at", { withTimezone: true }), createdAt: created() }, (t) => [index("posts_campaign").on(t.campaignId, t.createdAt), index("posts_circle").on(t.circleId, t.createdAt), check("post_one_place", sql`num_nonnulls(${t.campaignId}, ${t.circleId}) = 1`), check("circle_post_type", sql`${t.circleId} is null or ${t.type} <> 'selected'`)]);
export const communityComments = pgTable("community_comments", { id: id(), postId: uuid("post_id").notNull().references(() => communityPosts.id), authorId: userRef("author_id"), body: text().notNull(), accepted: boolean().notNull().default(false), removedAt: timestamp("removed_at", { withTimezone: true }), createdAt: created() }, (t) => [uniqueIndex("one_accepted_answer").on(t.postId).where(sql`${t.accepted}`)]);
export const reports = pgTable("reports", { id: id(), reporterId: userRef("reporter_id"), postId: uuid("post_id").references(() => communityPosts.id), commentId: uuid("comment_id").references(() => communityComments.id), reviewApplicationId: uuid("review_application_id"), reviewByAgency: boolean("review_by_agency"), agencyId: uuid("agency_id").references(() => agencies.id), photoOf: uuid("photo_of").references(() => users.id), coverOf: uuid("cover_of").references(() => campaigns.id), reason: text().notNull(), resolvedAt: timestamp("resolved_at", { withTimezone: true }), createdAt: created() }, (t) => [uniqueIndex("one_report_each").on(t.reporterId, t.postId), uniqueIndex("one_report_each_comment").on(t.reporterId, t.commentId), uniqueIndex("one_report_each_review").on(t.reporterId, t.reviewApplicationId), uniqueIndex("one_open_report_each_agency").on(t.reporterId, t.agencyId).where(sql`resolved_at is null`), uniqueIndex("one_open_report_each_photo").on(t.reporterId, t.photoOf).where(sql`resolved_at is null`), uniqueIndex("one_open_report_each_cover").on(t.reporterId, t.coverOf).where(sql`resolved_at is null`), check("report_one_target", sql`num_nonnulls(${t.postId}, ${t.commentId}, ${t.reviewApplicationId}, ${t.agencyId}, ${t.photoOf}, ${t.coverOf}) = 1`), foreignKey({ columns: [t.reviewApplicationId, t.reviewByAgency], foreignColumns: [reviews.applicationId, reviews.byAgency] })]);
export const deliverables = pgTable("deliverables", { id: id(), applicationId: applicationRef(), url: text().notNull(), status: text({ enum: ["submitted", "changes_requested", "approved"] }).notNull().default("submitted"), note: text(), liveUrl: text("live_url"), liveAt: timestamp("live_at", { withTimezone: true }), createdAt: created() });
export const payments = pgTable("payments", { applicationId: applicationRef().primaryKey(), amountPaise: integer("amount_paise").notNull(), markedBy: userRef("marked_by"), paidAt: created() });
export const notifications = pgTable("notifications", { id: id(), userId: userRef("user_id"), kind: text().notNull(), entityId: uuid("entity_id").notNull(), readAt: timestamp({ withTimezone: true }), pushedAt: timestamp("pushed_at", { withTimezone: true }), createdAt: created() }, (t) => [index("notifications_user").on(t.userId, t.createdAt)]);
export const savedCampaigns = pgTable("saved_campaigns", { userId: userRef("user_id"), campaignId: campaignRef(), createdAt: created() }, (t) => [primaryKey({ columns: [t.userId, t.campaignId] })]);
export const platformAdmins = pgTable("platform_admins", { userId: uuid("user_id").primaryKey().references(() => users.id) });
export const postVotes = pgTable("post_votes", { postId: uuid("post_id").notNull().references(() => communityPosts.id), userId: userRef("user_id"), value: smallint().notNull() }, (t) => [primaryKey({ columns: [t.postId, t.userId] }), check("vote_value", sql`${t.value} in (-1, 1)`)]);
// Blocking hides each person's posts and replies from the other. Nobody is told.
export const userBlocks = pgTable("user_blocks", { blockerId: userRef("blocker_id"), blockedId: userRef("blocked_id"), createdAt: created() }, (t) => [primaryKey({ columns: [t.blockerId, t.blockedId] })]);
// One review from each side once the work is paid. The ids are copied so ratings can be read without reading applications.
export const reviews = pgTable("reviews", { applicationId: applicationRef(), byAgency: boolean("by_agency").notNull(), agencyId: uuid("agency_id").references(() => agencies.id), creatorId: userRef("creator_id"), authorId: userRef("author_id"), rating: smallint().notNull(), comment: text().notNull().default(""), removedAt: timestamp("removed_at", { withTimezone: true }), createdAt: created() }, (t) => [primaryKey({ columns: [t.applicationId, t.byAgency] }), check("review_rating", sql`${t.rating} between 1 and 5`), index("reviews_agency").on(t.agencyId), index("reviews_creator").on(t.creatorId)]);

// Operations: request counts shared by every API instance, and server errors without messages or personal data.
export const rateHits = pgTable("rate_hits", { key: text().notNull(), window: integer("time_window").notNull(), count: integer().notNull() }, (t) => [primaryKey({ columns: [t.key, t.window] })]).enableRLS();
export const errorEvents = pgTable("error_events", { id: id(), requestId: text("request_id").notNull(), name: text().notNull(), path: text().notNull(), createdAt: created() }).enableRLS();

// Cities and categories that admins manage. Position keeps the order they were added in.
export const listOptions = pgTable("list_options", { kind: text({ enum: ["category", "city"] }).notNull(), name: text().notNull(), position: integer().generatedAlwaysAsIdentity() }, (t) => [primaryKey({ columns: [t.kind, t.name] }), uniqueIndex("list_options_name").on(t.kind, sql`lower(${t.name})`), check("list_options_kind", sql`${t.kind} in ('category', 'city')`)]).enableRLS();

// Retry protection: one row per create request, kept for a day. response stays null while the work runs.
export const idempotencyKeys = pgTable("idempotency_keys", { userId: uuid("user_id").notNull(), key: text().notNull(), fingerprint: text().notNull(), response: jsonb(), createdAt: created() }, (t) => [primaryKey({ columns: [t.userId, t.key] })]).enableRLS();

// Single-use team invite links. Only a hash of the token is stored.
export const agencyInvites = pgTable("agency_invites", { id: id(), agencyId: uuid("agency_id").notNull().references(() => agencies.id), tokenHash: text("token_hash").notNull().unique(), role: text({ enum: ["admin", "member", "viewer"] }).notNull(), createdBy: userRef("created_by"), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(), usedAt: timestamp("used_at", { withTimezone: true }), createdAt: created() }).enableRLS();
// How many creators and agencies may join. A missing row means no limit.
export const launchLimits = pgTable("launch_limits", { kind: text({ enum: ["creator", "agency"] }).primaryKey(), max: integer().notNull() }, (t) => [check("launch_limits_values", sql`${t.kind} in ('creator', 'agency') and ${t.max} >= 0`)]).enableRLS();
// One row per phone or browser that asked for push alerts.
export const pushSubscriptions = pgTable("push_subscriptions", { endpoint: text().primaryKey(), userId: userRef("user_id"), p256dh: text().notNull(), auth: text().notNull(), createdAt: created() }, (t) => [index("push_subscriptions_user").on(t.userId)]).enableRLS();

// Private: used to verify a publisher. The read role has no grant on it.
export const agencyContacts = pgTable("agency_contacts", { agencyId: uuid("agency_id").primaryKey().references(() => agencies.id, { onDelete: "cascade" }), area: text().notNull().default(""), phone: text().notNull().default("") });

// Legacy agency-invited PR sheet (kept working for existing invites; the approved-PR
// role for creators lives in pr_profiles below). No row rules grant these to app_user: only the service in pr.ts reads them, after its own checks.
export const prAssignments = pgTable("pr_assignments", { id: id(), campaignId: campaignRef(), userId: uuid("user_id").references(() => users.id), tokenHash: text("token_hash").notNull().unique(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(), commissionBps: integer("commission_bps").notNull(), budgetPaise: integer("budget_paise").notNull(), invitedBy: userRef("invited_by"), removedAt: timestamp("removed_at", { withTimezone: true }), createdAt: created() }, (t) => [uniqueIndex("pr_one_live").on(t.campaignId).where(sql`removed_at is null`), check("pr_commission", sql`${t.commissionBps} between 0 and 10000`), check("pr_budget", sql`${t.budgetPaise} >= 0`)]).enableRLS();
export const prRows = pgTable("pr_rows", { id: id(), campaignId: campaignRef(), creatorId: uuid("creator_id").references(() => creatorProfiles.userId), instagram: text().notNull(), name: text().notNull(), link: text().notNull().default(""), followers: integer(), avgViews: integer("avg_views"), niche: text().notNull().default(""), area: text().notNull().default(""), quotePaise: integer("quote_paise"), notes: text().notNull().default(""), decision: text({ enum: ["draft", "sent", "approved", "rejected"] }).notNull().default("draft"), comment: text().notNull().default(""), confirmedAt: timestamp("confirmed_at", { withTimezone: true }), addedBy: userRef("added_by"), createdAt: created() }, (t) => [uniqueIndex("pr_row_handle").on(t.campaignId, t.instagram), uniqueIndex("pr_row_creator").on(t.campaignId, t.creatorId).where(sql`creator_id is not null`), check("pr_decision", sql`${t.decision} in ('draft', 'sent', 'approved', 'rejected')`), check("pr_quote", sql`${t.quotePaise} >= 0`)]).enableRLS();

// Invoices a creator makes for a brand. Never edited, only cancelled. No row rules grant these to app_user: only invoices.ts reads them.
export const invoices = pgTable("invoices", { id: id(), creatorId: uuid("creator_id").notNull().references(() => creatorProfiles.userId), applicationId: uuid("application_id").references(() => applications.id), number: integer().notNull(), fromName: text("from_name").notNull(), billTo: text("bill_to").notNull(), description: text().notNull(), amountPaise: integer("amount_paise").notNull(), gstin: text(), gstBps: integer("gst_bps"), issuedOn: date("issued_on").notNull(), cancelledAt: timestamp("cancelled_at", { withTimezone: true }) }, (t) => [uniqueIndex("invoice_number").on(t.creatorId, t.number), check("invoice_amount", sql`${t.amountPaise} > 0`), check("invoice_gst", sql`${t.gstBps} is null or (${t.gstin} is not null and ${t.gstBps} between 1 and 4000)`)]).enableRLS();

// Agency-to-brand invoices. Margin stays inside the agency view: no row rules grant these to app_user, only finance.ts reads them.
export const agencyInvoices = pgTable("agency_invoices", { id: id(), agencyId: uuid("agency_id").notNull().references(() => agencies.id), brandId: uuid("brand_id").notNull().references(() => agencies.id), campaignId: uuid("campaign_id").references(() => campaigns.id), number: integer().notNull(), fromName: text("from_name").notNull(), billTo: text("bill_to").notNull(), description: text().notNull(), amountPaise: integer("amount_paise").notNull(), gstin: text(), gstBps: integer("gst_bps"), issuedOn: date("issued_on").notNull(), paidAt: timestamp("paid_at", { withTimezone: true }), cancelledAt: timestamp("cancelled_at", { withTimezone: true }) }, (t) => [uniqueIndex("agency_invoice_number").on(t.agencyId, t.number), index("agency_invoices_brand").on(t.brandId, t.issuedOn), index("agency_invoices_campaign").on(t.campaignId), check("agency_invoice_amount", sql`${t.amountPaise} > 0`), check("agency_invoice_gst", sql`${t.gstBps} is null or (${t.gstin} is not null and ${t.gstBps} between 1 and 4000)`) ]).enableRLS();

// Approved-PR role for a creator on the same login. One row per creator: it is the
// request while pending/rejected and the PR profile once approved. No row rules grant
// these tables to app_user: only pr-role.ts reads them, after its own checks.
export const prProfiles = pgTable("pr_profiles", { userId: uuid("user_id").primaryKey().references(() => creatorProfiles.userId), status: text({ enum: ["pending", "approved", "rejected"] }).notNull().default("pending"), justification: text().notNull(), agenciesWorked: text("agencies_worked").notNull(), whatsapp: text().notNull(), reviewedBy: uuid("reviewed_by").references(() => users.id), reviewedAt: timestamp("reviewed_at", { withTimezone: true }), reviewReason: text("review_reason"), createdAt: created(), updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow() }, (t) => [check("pr_profile_status", sql`${t.status} in ('pending', 'approved', 'rejected')`), index("pr_profiles_status").on(t.status, t.createdAt)]).enableRLS();

// A shortlist an approved PR sends to an agency on Fusio, or exports as CSV for an
// outside agency reached on WhatsApp (contact only, no proof is stored).
export const prShortlists = pgTable("pr_shortlists", { id: id(), prUserId: uuid("pr_user_id").notNull().references(() => prProfiles.userId), campaignId: uuid("campaign_id").references(() => campaigns.id), title: text().notNull().default(""), agencyId: uuid("agency_id").references(() => agencies.id), externalAgencyName: text("external_agency_name"), externalWhatsapp: text("external_whatsapp"), commissionPayer: text("commission_payer", { enum: ["creator", "brand"] }).notNull().default("creator"), commissionBps: integer("commission_bps"), commissionAmountPaise: integer("commission_amount_paise"), status: text({ enum: ["draft", "sent"] }).notNull().default("draft"), sentAt: timestamp("sent_at", { withTimezone: true }), createdAt: created(), updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow() }, (t) => [index("pr_shortlists_pr").on(t.prUserId, t.createdAt), index("pr_shortlists_agency").on(t.agencyId, t.status), check("pr_shortlist_status", sql`${t.status} in ('draft', 'sent')`), check("pr_shortlist_payer", sql`${t.commissionPayer} in ('creator', 'brand')`), check("pr_shortlist_bps", sql`${t.commissionBps} is null or ${t.commissionBps} between 0 and 10000`), check("pr_shortlist_amount", sql`${t.commissionAmountPaise} is null or ${t.commissionAmountPaise} >= 0`), check("pr_shortlist_one_agency", sql`not (${t.agencyId} is not null and ${t.externalAgencyName} is not null)`)]).enableRLS();

// paymentDetails is a snapshot the creator supplies when they approve consent.
// It is never entered by the PR and never leaves Fusio without that consent.
export const prShortlistRows = pgTable("pr_shortlist_rows", { id: id(), shortlistId: uuid("shortlist_id").notNull().references(() => prShortlists.id), creatorId: uuid("creator_id").notNull().references(() => creatorProfiles.userId), quotePaise: integer("quote_paise"), paymentDetails: text("payment_details"), consentStatus: text("consent_status", { enum: ["not_requested", "pending", "approved", "declined"] }).notNull().default("not_requested"), createdAt: created() }, (t) => [uniqueIndex("pr_shortlist_row_creator").on(t.shortlistId, t.creatorId), check("pr_shortlist_row_quote", sql`${t.quotePaise} is null or ${t.quotePaise} >= 0`), check("pr_shortlist_row_consent", sql`${t.consentStatus} in ('not_requested', 'pending', 'approved', 'declined')`)]).enableRLS();

// The consent record behind a row's consentStatus: one per creator per shortlist.
export const prConsents = pgTable("pr_consents", { id: id(), rowId: uuid("row_id").notNull().unique().references(() => prShortlistRows.id), shortlistId: uuid("shortlist_id").notNull().references(() => prShortlists.id), creatorId: uuid("creator_id").notNull().references(() => creatorProfiles.userId), status: text({ enum: ["pending", "approved", "declined"] }).notNull().default("pending"), requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(), decidedAt: timestamp("decided_at", { withTimezone: true }) }, (t) => [uniqueIndex("pr_consent_creator_shortlist").on(t.shortlistId, t.creatorId), index("pr_consents_creator").on(t.creatorId, t.status), check("pr_consent_status", sql`${t.status} in ('pending', 'approved', 'declined')`)]).enableRLS();
