CREATE TABLE "launch_limits" (
	"kind" text PRIMARY KEY NOT NULL,
	"max" integer NOT NULL,
	CONSTRAINT "launch_limits_values" CHECK ("launch_limits"."kind" in ('creator', 'agency') and "launch_limits"."max" >= 0)
);
--> statement-breakpoint
ALTER TABLE "launch_limits" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
INSERT INTO "launch_limits" ("kind", "max") VALUES ('creator', 50), ('agency', 50);
