-- Circles. Run this once, before deploying the code.
begin;
CREATE TABLE "circles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"name" text NOT NULL,
	"city" text,
	"description" text DEFAULT '' NOT NULL,
	"removed_at" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "circles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TABLE "circle_members" (
	"circle_id" uuid NOT NULL REFERENCES "circles"("id"),
	"user_id" uuid NOT NULL REFERENCES "users"("id"),
	"joinedAt" timestamp with time zone DEFAULT now() NOT NULL,
	PRIMARY KEY ("circle_id", "user_id")
);
--> statement-breakpoint
ALTER TABLE "circle_members" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TABLE "campaign_circles" (
	"campaign_id" uuid NOT NULL REFERENCES "campaigns"("id"),
	"circle_id" uuid NOT NULL REFERENCES "circles"("id"),
	PRIMARY KEY ("campaign_id", "circle_id")
);
--> statement-breakpoint
ALTER TABLE "campaign_circles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "community_posts" ALTER COLUMN "campaign_id" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "community_posts" ADD COLUMN "circle_id" uuid REFERENCES "circles"("id");
--> statement-breakpoint
ALTER TABLE "community_posts" ADD CONSTRAINT "post_one_place" CHECK (num_nonnulls("campaign_id", "circle_id") = 1);
--> statement-breakpoint
ALTER TABLE "community_posts" ADD CONSTRAINT "circle_post_type" CHECK ("circle_id" is null or "type" <> 'selected');
--> statement-breakpoint
CREATE INDEX "posts_circle" ON "community_posts" ("circle_id", "createdAt");
--> statement-breakpoint
INSERT INTO "circles" ("slug", "name", "city", "description") VALUES
	('coimbatorelocalshops', '#coimbatorelocalshops', 'Coimbatore', 'Local shops and the creators who like them.'),
	('travelopportunities', '#travelopportunities', NULL, 'Trips, stays and travel collaborations.'),
	('foodreviewchennai', '#foodreviewchennai', 'Chennai', 'Food reviews around Chennai.'),
	('coimbatore', '#coimbatore', 'Coimbatore', 'Creators and businesses in Coimbatore.'),
	('chennai', '#chennai', 'Chennai', 'Creators and businesses in Chennai.');
insert into drizzle.__drizzle_migrations (hash, created_at) values ('0f32ad58bc26ca3308c69adc4d5fb7ce99b5f06971a7c2dc4ca89cdba0fbdbf9', 1799100000000);
commit;
