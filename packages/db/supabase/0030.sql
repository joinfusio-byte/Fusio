-- Run once, after 0029.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "reports" DROP CONSTRAINT "report_one_target";
ALTER TABLE "agencies" ADD COLUMN "logo_at" timestamp with time zone;
ALTER TABLE "campaigns" ADD COLUMN "cover_at" timestamp with time zone;
ALTER TABLE "reports" ADD COLUMN "cover_of" uuid;
ALTER TABLE "reports" ADD CONSTRAINT "reports_cover_of_campaigns_id_fk" FOREIGN KEY ("cover_of") REFERENCES "public"."campaigns"("id") ON DELETE no action ON UPDATE no action;
CREATE UNIQUE INDEX "one_open_report_each_cover" ON "reports" USING btree ("reporter_id","cover_of") WHERE resolved_at is null;
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id", "reports"."agency_id", "reports"."photo_of", "reports"."cover_of") = 1);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('b0648867ff6c768ea414f5d86a04c38dcc85aae789338168da36e6314972370b', 1798500016000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and column_name in ('cover_at', 'logo_at', 'cover_of');
