ALTER TABLE "reports" ADD COLUMN "agency_id" uuid;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_report_each_agency" ON "reports" USING btree ("reporter_id","agency_id") WHERE resolved_at is null;--> statement-breakpoint
ALTER TABLE "reports" DROP CONSTRAINT "report_one_target";--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id", "reports"."agency_id") = 1);