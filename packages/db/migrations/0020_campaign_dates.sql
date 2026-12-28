ALTER TABLE "campaigns" ADD COLUMN "city" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "visit_on" date;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "post_by" date;