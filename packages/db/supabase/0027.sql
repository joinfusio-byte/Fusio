-- Run once, after 0026.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "campaigns" ADD COLUMN "pay_type" text DEFAULT 'paid' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "barter" text DEFAULT '' NOT NULL;
ALTER TABLE "campaigns" DROP CONSTRAINT "pay_range";
ALTER TABLE "applications" DROP CONSTRAINT "quote_positive";
ALTER TABLE "campaigns" ADD CONSTRAINT "pay_type_known" CHECK ("campaigns"."pay_type" in ('paid', 'barter', 'mixed'));
ALTER TABLE "campaigns" ADD CONSTRAINT "pay_range" CHECK (case when "campaigns"."pay_type" = 'barter' then "campaigns"."min_paise" = 0 and "campaigns"."max_paise" = 0 else "campaigns"."min_paise" > 0 and "campaigns"."max_paise" >= "campaigns"."min_paise" end);
ALTER TABLE "applications" ADD CONSTRAINT "quote_not_negative" CHECK ("applications"."quote_paise" >= 0);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('c896a45f03a2b6fbc232789285c8482ec75e4a722a77a832494d5d5e9cb95212', 1798500013000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'campaigns' and column_name in ('pay_type','barter');
