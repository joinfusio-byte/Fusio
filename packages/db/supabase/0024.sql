-- Run once, after 0023.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "agencies" ADD COLUMN "about" text DEFAULT '' NOT NULL;
ALTER TABLE "agencies" ADD COLUMN "website" text DEFAULT '' NOT NULL;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('fa26de498d5105230e2db02a10b16d1e17f277e5d6c2ed49216516526b843467', 1798500010000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'agencies' and column_name in ('about','website');
