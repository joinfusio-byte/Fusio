-- Run once in the Supabase SQL Editor, after 0012.sql.
begin;
do $$ begin
  if to_regclass('public.platform_admins') is null then raise exception 'Run 0012.sql first.'; end if;
end $$;
ALTER TYPE "public"."campaign_status" ADD VALUE 'paused';
CREATE TABLE "post_votes" (
	"post_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"value" smallint NOT NULL,
	CONSTRAINT "post_votes_post_id_user_id_pk" PRIMARY KEY("post_id","user_id"),
	CONSTRAINT "vote_value" CHECK ("post_votes"."value" in (-1, 1))
);
CREATE TABLE "user_blocks" (
	"blocker_id" uuid NOT NULL,
	"blocked_id" uuid NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_blocks_blocker_id_blocked_id_pk" PRIMARY KEY("blocker_id","blocked_id")
);
ALTER TABLE "community_comments" ADD COLUMN "accepted" boolean DEFAULT false NOT NULL;
ALTER TABLE "post_votes" ADD CONSTRAINT "post_votes_post_id_community_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."community_posts"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "post_votes" ADD CONSTRAINT "post_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "user_blocks" ADD CONSTRAINT "user_blocks_blocker_id_users_id_fk" FOREIGN KEY ("blocker_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "user_blocks" ADD CONSTRAINT "user_blocks_blocked_id_users_id_fk" FOREIGN KEY ("blocked_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
CREATE UNIQUE INDEX "one_accepted_answer" ON "community_comments" USING btree ("post_id") WHERE "community_comments"."accepted";
-- No grants: only the API's service connection may use these tables.
ALTER TABLE "post_votes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_blocks" ENABLE ROW LEVEL SECURITY;

insert into drizzle.__drizzle_migrations (hash, created_at) values ('361a4fb57936ffab252bb2300482d7082812aff1133ac8ca81d387f5d0bfb70c', 1798460000000);
commit;
select count(*) as tables_created from pg_tables where schemaname = 'public';
