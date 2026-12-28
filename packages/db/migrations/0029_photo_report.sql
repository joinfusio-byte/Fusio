ALTER TABLE "reports" DROP CONSTRAINT "report_one_target";--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "photo_of" uuid;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_photo_of_users_id_fk" FOREIGN KEY ("photo_of") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_report_each_photo" ON "reports" USING btree ("reporter_id","photo_of") WHERE resolved_at is null;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id", "reports"."agency_id", "reports"."photo_of") = 1);