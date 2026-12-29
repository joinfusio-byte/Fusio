-- Read only. Changes nothing. Every value in the result should be true.
select
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'idempotency_keys' and column_name in ('user_id','key','fingerprint','response','createdAt')) = 5 as m32_columns,
  exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'idempotency_keys_user_id_key_pk') as m32_primary_key,
  exists (select 1 from pg_class where oid = to_regclass('public.idempotency_keys') and relrowsecurity) as m32_row_rules_on,
  exists (select 1 from drizzle.__drizzle_migrations where created_at = 1798500018000) as m32_recorded;
