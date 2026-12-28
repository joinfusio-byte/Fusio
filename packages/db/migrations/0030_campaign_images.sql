ALTER TABLE "reports" DROP CONSTRAINT "report_one_target";--> statement-breakpoint
ALTER TABLE "agencies" ADD COLUMN "logo_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "cover_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "cover_of" uuid;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_cover_of_campaigns_id_fk" FOREIGN KEY ("cover_of") REFERENCES "public"."campaigns"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_report_each_cover" ON "reports" USING btree ("reporter_id","cover_of") WHERE resolved_at is null;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id", "reports"."agency_id", "reports"."photo_of", "reports"."cover_of") = 1);