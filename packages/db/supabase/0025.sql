-- Run once, after 0024.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "reports" ADD COLUMN "agency_id" uuid;
ALTER TABLE "reports" ADD CONSTRAINT "reports_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE no action ON UPDATE no action;
CREATE UNIQUE INDEX "one_open_report_each_agency" ON "reports" USING btree ("reporter_id","agency_id") WHERE resolved_at is null;
ALTER TABLE "reports" DROP CONSTRAINT "report_one_target";
ALTER TABLE "reports" ADD CONSTRAINT "report_one_target" CHECK (num_nonnulls("reports"."post_id", "reports"."comment_id", "reports"."review_application_id", "reports"."agency_id") = 1);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('318c82e6e5e25cf5b98a48c03d41b96d0d31715886da19bd6b83d99b6902e266', 1798500011000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'reports' and column_name = 'agency_id';
