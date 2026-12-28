-- Run once, after 0022.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "applications" ADD COLUMN "delivery_days" integer;
ALTER TABLE "applications" ADD COLUMN "terms_accepted_at" timestamp with time zone;
ALTER TABLE "campaigns" ADD COLUMN "usage_rights" text DEFAULT '' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "pay_within_days" integer;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('d321253a074f2383d5e1c0c87761eb2737b7629f3b8c3cfdc42d888d4e0a4400', 1798500009000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and column_name in ('usage_rights','pay_within_days','delivery_days','terms_accepted_at');
