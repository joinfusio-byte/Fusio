-- PR role and shortlist sheet. Run this once, before deploying the code.
begin;
ALTER TABLE "campaigns" ADD COLUMN "pr_on" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
CREATE TABLE "pr_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL REFERENCES "campaigns"("id"),
	"user_id" uuid REFERENCES "users"("id"),
	"token_hash" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	"commission_bps" integer NOT NULL,
	"budget_paise" integer NOT NULL,
	"invited_by" uuid NOT NULL REFERENCES "users"("id"),
	"removed_at" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pr_commission" CHECK ("commission_bps" between 0 and 10000),
	CONSTRAINT "pr_budget" CHECK ("budget_paise" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "pr_one_live" ON "pr_assignments" ("campaign_id") WHERE "removed_at" is null;
--> statement-breakpoint
ALTER TABLE "pr_assignments" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TABLE "pr_rows" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL REFERENCES "campaigns"("id"),
	"creator_id" uuid REFERENCES "creator_profiles"("user_id"),
	"instagram" text NOT NULL,
	"name" text NOT NULL,
	"link" text DEFAULT '' NOT NULL,
	"followers" integer,
	"avg_views" integer,
	"niche" text DEFAULT '' NOT NULL,
	"area" text DEFAULT '' NOT NULL,
	"quote_paise" integer,
	"notes" text DEFAULT '' NOT NULL,
	"decision" text DEFAULT 'draft' NOT NULL,
	"comment" text DEFAULT '' NOT NULL,
	"confirmed_at" timestamp with time zone,
	"added_by" uuid NOT NULL REFERENCES "users"("id"),
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pr_decision" CHECK ("decision" in ('draft', 'sent', 'approved', 'rejected')),
	CONSTRAINT "pr_quote" CHECK ("quote_paise" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "pr_row_handle" ON "pr_rows" ("campaign_id", "instagram");
--> statement-breakpoint
CREATE UNIQUE INDEX "pr_row_creator" ON "pr_rows" ("campaign_id", "creator_id") WHERE "creator_id" is not null;
--> statement-breakpoint
ALTER TABLE "pr_rows" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('48f47bcb41c4bd6faf0ffe63784204b9274ae0833752d065554e357f966b7273', 1799000000000);
commit;
