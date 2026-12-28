-- Run once in the Supabase SQL Editor.
begin;
ALTER TABLE "community_posts" ADD COLUMN "pinned" boolean DEFAULT false NOT NULL;
ALTER TABLE "community_posts" ADD COLUMN "removed_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('090bec74058cc9946710a6774657e330c06a210123e4b98c50716c1b528aa1f7', 1798456193033);
commit;
select count(*) as post_columns_added from information_schema.columns where table_name = 'community_posts' and column_name in ('pinned', 'removed_at');
