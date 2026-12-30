-- Phone alerts. Run this before pushing the code.
begin;
CREATE TABLE "push_subscriptions" (
	"endpoint" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "push_subscriptions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notifications" ADD COLUMN "pushed_at" timestamp with time zone;
ALTER TABLE "push_subscriptions" ADD CONSTRAINT "push_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
CREATE INDEX "push_subscriptions_user" ON "push_subscriptions" USING btree ("user_id");
UPDATE "notifications" SET "pushed_at" = now();
insert into drizzle.__drizzle_migrations (hash, created_at) values ('2bd1f0fc1e4d0ec5ef7f3afde9e3421f8d10fb48768a5ca9a05c428ebd042678', 1798588691047);
commit;
