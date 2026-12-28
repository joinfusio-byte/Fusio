-- Run once, after 0018.sql and BEFORE pushing the code that needs it.
begin;
CREATE TABLE "error_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" text NOT NULL,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "error_events" ENABLE ROW LEVEL SECURITY;
CREATE TABLE "rate_hits" (
	"key" text NOT NULL,
	"time_window" integer NOT NULL,
	"count" integer NOT NULL,
	CONSTRAINT "rate_hits_key_time_window_pk" PRIMARY KEY("key","time_window")
);

ALTER TABLE "rate_hits" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('41f8cb1dcb7e5bf1f9b5f794ee3d628553ca1e0c3f4280005e6c8a7d50f96653', 1798500005000);
commit;
select count(*) as new_tables from information_schema.tables where table_schema = 'public' and table_name in ('rate_hits','error_events');
