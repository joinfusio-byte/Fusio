-- Read only. Changes nothing. Every value in the result should be true.
select
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'agencies' and column_name in ('about','website')) = 2 as m24_columns,
  exists (select 1 from drizzle.__drizzle_migrations where created_at = 1798500010000) as m24_recorded,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'reports' and column_name = 'agency_id')
    and exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'one_open_report_each_agency')
    and exists (select 1 from pg_constraint where conname = 'report_one_target' and pg_get_constraintdef(oid) like '%agency_id%') as m25_columns_and_rules,
  exists (select 1 from drizzle.__drizzle_migrations where created_at = 1798500011000) as m25_recorded,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'creator_profiles' and column_name = 'languages') as m26_columns,
  exists (select 1 from drizzle.__drizzle_migrations where created_at = 1798500012000) as m26_recorded;
