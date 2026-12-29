-- Run once, after 0036.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "campaigns" ADD COLUMN "featured_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('2e70bea1efbbe4de97d0b9921ec8aedd603a05713654b59505982ccfce3ce721', 1798500023000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'campaigns' and column_name = 'featured_at';
