-- Follower count checked by an admin. Run this before deploying the code.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "ig_followers" integer;
--> statement-breakpoint
ALTER TABLE "creator_profiles" ADD COLUMN "ig_checked_at" timestamp with time zone;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('5c7fc7b7540e95652690a2aa2a73f709b2836f1b96738cda9ea97b04eddb82d2', 1798800000000);
commit;
