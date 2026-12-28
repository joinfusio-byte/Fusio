-- Run once, after 0025.sql and BEFORE pushing the code that needs it.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "languages" text DEFAULT '' NOT NULL;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('5df82d578745603f280bb9ddc7c736dbd43d0cfc3deffdbb12da427bf0378c8d', 1798500012000);
commit;
select count(*) as new_columns from information_schema.columns where table_schema = 'public' and table_name = 'creator_profiles' and column_name = 'languages';
