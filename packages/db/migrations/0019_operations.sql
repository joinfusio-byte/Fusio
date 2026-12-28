CREATE TABLE "error_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" text NOT NULL,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "error_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "rate_hits" (
	"key" text NOT NULL,
	"time_window" integer NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "rate_hits_key_time_window_pk" PRIMARY KEY("key","time_window")
);
--> statement-breakpoint
ALTER TABLE "rate_hits" ENABLE ROW LEVEL SECURITY;