-- Approved-PR role. Run this once in the Supabase SQL editor, before deploying the code.
begin;
-- Approved-PR role: a creator on the same login, approved by an admin.
-- PR campaigns reuse campaigns with pr_owner_id as runner (agency_id null) and
-- are circle-only: visibility 'circle', never public or in Discover.
-- Legacy pr_assignments/pr_rows are untouched and keep working.
ALTER TABLE "campaigns" ALTER COLUMN "agency_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "pr_owner_id" uuid REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "reviews" ALTER COLUMN "agency_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "visibility" text NOT NULL DEFAULT 'public';--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_one_runner" CHECK (("agency_id" IS NOT NULL) <> ("pr_owner_id" IS NOT NULL));--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_pr_circle_only" CHECK ("pr_owner_id" IS NULL OR "visibility" = 'circle');--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_visibility" CHECK ("visibility" IN ('public', 'circle') AND ("visibility" = 'public' OR "pr_owner_id" IS NOT NULL));--> statement-breakpoint
CREATE TABLE "pr_profiles" (
  "user_id" uuid PRIMARY KEY REFERENCES "creator_profiles"("user_id") NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "justification" text NOT NULL,
  "agencies_worked" text NOT NULL,
  "whatsapp" text NOT NULL,
  "reviewed_by" uuid REFERENCES "users"("id"),
  "reviewed_at" timestamp with time zone,
  "review_reason" text,
  "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "pr_profile_status" CHECK ("status" IN ('pending', 'approved', 'rejected'))
);--> statement-breakpoint
CREATE INDEX "pr_profiles_status" ON "pr_profiles" ("status", "createdAt");--> statement-breakpoint
ALTER TABLE "pr_profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "pr_shortlists" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "pr_user_id" uuid NOT NULL REFERENCES "pr_profiles"("user_id"),
  "campaign_id" uuid REFERENCES "campaigns"("id"),
  "title" text NOT NULL DEFAULT '',
  "agency_id" uuid REFERENCES "agencies"("id"),
  "external_agency_name" text,
  "external_whatsapp" text,
  "commission_payer" text NOT NULL DEFAULT 'creator',
  "commission_bps" integer,
  "commission_amount_paise" integer,
  "status" text NOT NULL DEFAULT 'draft',
  "sent_at" timestamp with time zone,
  "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "pr_shortlist_status" CHECK ("status" IN ('draft', 'sent')),
  CONSTRAINT "pr_shortlist_payer" CHECK ("commission_payer" IN ('creator', 'brand')),
  CONSTRAINT "pr_shortlist_bps" CHECK ("commission_bps" IS NULL OR "commission_bps" BETWEEN 0 AND 10000),
  CONSTRAINT "pr_shortlist_amount" CHECK ("commission_amount_paise" IS NULL OR "commission_amount_paise" >= 0),
  CONSTRAINT "pr_shortlist_one_agency" CHECK (NOT ("agency_id" IS NOT NULL AND "external_agency_name" IS NOT NULL))
);--> statement-breakpoint
CREATE INDEX "pr_shortlists_pr" ON "pr_shortlists" ("pr_user_id", "createdAt");--> statement-breakpoint
CREATE INDEX "pr_shortlists_agency" ON "pr_shortlists" ("agency_id", "status");--> statement-breakpoint
ALTER TABLE "pr_shortlists" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "pr_shortlist_rows" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "shortlist_id" uuid NOT NULL REFERENCES "pr_shortlists"("id"),
  "creator_id" uuid NOT NULL REFERENCES "creator_profiles"("user_id"),
  "quote_paise" integer,
  "payment_details" text,
  "consent_status" text NOT NULL DEFAULT 'not_requested',
  "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "pr_shortlist_row_quote" CHECK ("quote_paise" IS NULL OR "quote_paise" >= 0),
  CONSTRAINT "pr_shortlist_row_consent" CHECK ("consent_status" IN ('not_requested', 'pending', 'approved', 'declined'))
);--> statement-breakpoint
CREATE UNIQUE INDEX "pr_shortlist_row_creator" ON "pr_shortlist_rows" ("shortlist_id", "creator_id");--> statement-breakpoint
ALTER TABLE "pr_shortlist_rows" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "pr_consents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "row_id" uuid NOT NULL UNIQUE REFERENCES "pr_shortlist_rows"("id"),
  "shortlist_id" uuid NOT NULL REFERENCES "pr_shortlists"("id"),
  "creator_id" uuid NOT NULL REFERENCES "creator_profiles"("user_id"),
  "status" text NOT NULL DEFAULT 'pending',
  "requested_at" timestamp with time zone NOT NULL DEFAULT now(),
  "decided_at" timestamp with time zone,
  CONSTRAINT "pr_consent_status" CHECK ("status" IN ('pending', 'approved', 'declined'))
);--> statement-breakpoint
CREATE UNIQUE INDEX "pr_consent_creator_shortlist" ON "pr_consents" ("shortlist_id", "creator_id");--> statement-breakpoint
CREATE INDEX "pr_consents_creator" ON "pr_consents" ("creator_id", "status");--> statement-breakpoint
ALTER TABLE "pr_consents" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
-- Row rules: a PR circle campaign is readable only by its PR owner, members of
-- its target circle, its applicants and platform admins. Never the public.
CREATE FUNCTION pr_circle_member(c uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
$$ SELECT EXISTS (SELECT 1 FROM campaign_circles cc JOIN circle_members cm ON cm.circle_id = cc.circle_id WHERE cc.campaign_id = c AND cm.user_id = app_uid()) $$;--> statement-breakpoint
CREATE FUNCTION my_pr_campaign(c uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
$$ SELECT EXISTS (SELECT 1 FROM campaigns WHERE id = c AND pr_owner_id = app_uid()) $$;--> statement-breakpoint
CREATE FUNCTION is_platform_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
$$ SELECT EXISTS (SELECT 1 FROM platform_admins WHERE user_id = app_uid()) $$;--> statement-breakpoint
CREATE FUNCTION pr_owner_visible(u uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
$$ SELECT EXISTS (SELECT 1 FROM campaigns WHERE pr_owner_id = u AND status = 'published' AND (pr_circle_member(id) OR have_applied(id))) $$;--> statement-breakpoint
DROP POLICY campaign_read ON campaigns;--> statement-breakpoint
CREATE POLICY campaign_read ON campaigns FOR SELECT TO app_user USING (
  (status = 'published' AND pr_owner_id IS NULL)
  OR my_campaign(id, '{owner,admin,member,viewer}')
  OR pr_owner_id = app_uid()
  OR (status = 'published' AND pr_circle_member(id))
  OR is_platform_admin()
);--> statement-breakpoint
DROP POLICY application_read ON applications;--> statement-breakpoint
CREATE POLICY application_read ON applications FOR SELECT TO app_user USING (creator_id = app_uid() OR my_campaign(campaign_id, '{owner,admin,member,viewer}') OR my_pr_campaign(campaign_id));--> statement-breakpoint
DROP POLICY application_insert ON applications;--> statement-breakpoint
CREATE POLICY application_insert ON applications FOR INSERT TO app_user WITH CHECK (
  creator_id = app_uid() AND status = 'Applied' AND is_published(campaign_id)
  AND (my_pr_campaign(campaign_id) OR pr_circle_member(campaign_id)
       OR EXISTS (SELECT 1 FROM campaigns WHERE id = campaign_id AND pr_owner_id IS NULL))
);--> statement-breakpoint
DROP POLICY user_read ON users;--> statement-breakpoint
CREATE POLICY user_read ON users FOR SELECT TO app_user USING (id = app_uid() OR applied_to_mine(id) OR pr_owner_visible(id));
insert into drizzle.__drizzle_migrations (hash, created_at) values ('024408da9d93590972ae91297cb758fb7beb16e5e36a8cbda4e5651881d75381', 1799700000000) on conflict do nothing;
commit;
