-- Run once, after 0031.sql and BEFORE pushing the code that needs it.
begin;
CREATE TABLE "idempotency_keys" (
	"user_id" uuid NOT NULL,
	"key" text NOT NULL,
	"fingerprint" text NOT NULL,
	"response" jsonb,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "idempotency_keys_user_id_key_pk" PRIMARY KEY("user_id","key")
);
ALTER TABLE "idempotency_keys" ENABLE ROW LEVEL SECURITY;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('0a442203c4513ae876e8df3d39a67b33fa85b6a3a88e128dc1ed085eb148447e', 1798500018000);
commit;
select count(*) as new_tables from information_schema.tables where table_schema = 'public' and table_name = 'idempotency_keys';
