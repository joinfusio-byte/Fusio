-- Run once, after 0019.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "campaigns" ADD COLUMN "city" text DEFAULT '' NOT NULL;
ALTER TABLE "campaigns" ADD COLUMN "visit_on" date;
ALTER TABLE "campaigns" ADD COLUMN "post_by" date;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('e80bee239dedeb82a61e60bc31d2c1c84550d1c77779bddf625585b3a8806e0d', 1798500006000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'campaigns' and column_name in ('city','visit_on','post_by');
