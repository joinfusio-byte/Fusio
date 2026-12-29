-- Run once, after 0037.sql and BEFORE pushing the code that needs it.
begin;
CREATE TABLE "launch_limits" (
	"kind" text PRIMARY KEY NOT NULL,
	"max" integer NOT NULL,
	CONSTRAINT "launch_limits_values" CHECK ("launch_limits"."kind" in ('creator', 'agency') and "launch_limits"."max" >= 0)
);

ALTER TABLE "launch_limits" ENABLE ROW LEVEL SECURITY;
INSERT INTO "launch_limits" ("kind", "max") VALUES ('creator', 50), ('agency', 50);
insert into drizzle.__drizzle_migrations (hash, created_at) values ('61b74894b10d96b8956eb83dcdc6c4ec5d0041f7bc933f6b681ebdade8516e78', 1798500024000);
commit;
select kind, max from launch_limits order by kind;
