ALTER TABLE "applications" ADD COLUMN "delivery_days" integer;--> statement-breakpoint
ALTER TABLE "applications" ADD COLUMN "terms_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "usage_rights" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "pay_within_days" integer;