-- OPTIONAL launch options. Safe to run more than once; adds only missing rows.
-- Run in the Supabase SQL editor only if these cities/categories are missing
-- in Admin > Options. This is not a migration and changes no existing data.
insert into "list_options" ("kind", "name") values
  ('city', 'Coimbatore'),
  ('city', 'Tirupur'),
  ('city', 'Salem'),
  ('city', 'Erode'),
  ('city', 'Chennai'),
  ('category', 'Food'),
  ('category', 'Beauty'),
  ('category', 'Fashion'),
  ('category', 'Lifestyle'),
  ('category', 'Travel'),
  ('category', 'Fitness'),
  ('category', 'Education'),
  ('category', 'Technology')
on conflict do nothing;
