-- Run once, after 0032.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "deliverables" ADD COLUMN "live_url" text;
ALTER TABLE "deliverables" ADD COLUMN "live_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('88784c5961f0092e629abe385ed876ad4864651b749b4c79b7aa599bcc8490ac', 1798500019000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'deliverables' and column_name in ('live_url', 'live_at');
