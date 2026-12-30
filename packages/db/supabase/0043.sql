-- Content submit-by date on campaigns. Run this before deploying the code.
begin;
ALTER TABLE "campaigns" ADD COLUMN "submit_by" date;
insert into drizzle.__drizzle_migrations (hash, created_at) values ('100418697610e25010d04b833622473605f04d78a78248ff09c5cdef69df9e40', 1798900000000);
commit;
