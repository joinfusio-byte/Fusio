-- Official Instagram connection. Run this once, before deploying the code.
begin;
ALTER TABLE "creator_profiles" ADD COLUMN "ig_synced_at" timestamp with time zone;
--> statement-breakpoint
CREATE TABLE "instagram_links" (
	"user_id" uuid PRIMARY KEY NOT NULL REFERENCES "creator_profiles"("user_id"),
	"ig_id" text NOT NULL CONSTRAINT "instagram_links_ig_id_unique" UNIQUE,
	"username" text NOT NULL,
	"token_enc" text NOT NULL,
	"token_expires_at" timestamp with time zone,
	"connected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"needs_reconnect" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "instagram_links" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('acc6bc7e592453f1e40b4c76611b6c668d9b4e1e49180e20d292b3fc49814944', 1799300000000);
commit;
