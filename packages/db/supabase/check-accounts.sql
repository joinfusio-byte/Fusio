-- Read only. Changes nothing. One row per check for the four test accounts. No phone numbers or keys are shown.
with accounts(role, email) as (values
  ('1 admin', 'joinfusio@gmail.com'),
  ('2 creator', 'heslibk@gmail.com'),
  ('3 brand', 'kabsonkabilesh@gmail.com'),
  ('4 agency', 'kabeleshwas@gmail.com')
),
who as (
  select a.role, a.email, u.id, u.suspended_at, u.deleted_at
  from accounts a
  left join auth.users au on lower(au.email) = a.email
  left join public.users u on u.id = au.id
),
org as (
  select w.role, w.email, g.*, m.role as member_role, c.area, c.phone
  from who w
  join agency_members m on m.user_id = w.id
  join agencies g on g.id = m.agency_id
  left join agency_contacts c on c.agency_id = g.id
),
checks(role, check_name, ok, detail) as (
  select role, 'signed in once', id is not null, email from who
  union all
  select role, 'not suspended or deleted', suspended_at is null and deleted_at is null, '' from who where id is not null
  union all
  select role, 'is platform admin', exists (select 1 from platform_admins p where p.user_id = who.id), '' from who where role = '1 admin'
  union all
  select role, 'is NOT platform admin', not exists (select 1 from platform_admins p where p.user_id = who.id), '' from who where role <> '1 admin'
  union all
  select role, 'one side only (creator or business)',
    not (exists (select 1 from creator_profiles p where p.user_id = who.id) and exists (select 1 from agency_members m where m.user_id = who.id)), ''
    from who where id is not null
  union all
  select w.role, v.name, coalesce(v.ok, false), v.detail
  from who w
  left join creator_profiles p on p.user_id = w.id
  left join user_contacts t on t.user_id = w.id
  cross join lateral (values
    ('creator profile exists', p.user_id is not null, ''),
    ('phone saved', coalesce(t.phone, '') <> '', ''),
    ('area and niche', p.area <> '' and p.niche <> '', coalesce(p.area || ' / ' || p.niche, '')),
    ('followers within 3000 to 100000', p.followers between 3000 and 100000, coalesce(p.followers::text, '')),
    ('Instagram username', p.instagram <> '', coalesce(p.instagram, '')),
    ('Instagram verified (needed before Select)', p.instagram <> '' and p.ig_verified = p.instagram, 'done in test AD-02'),
    ('bio and portfolio', p.bio <> '' and p.portfolio <> '', ''),
    ('rates', p.reel_paise is not null and p.story_paise is not null and p.post_paise is not null, ''),
    ('photo uploaded', p.photo_at is not null, '')
  ) v(name, ok, detail)
  where w.role = '2 creator'
  union all
  select role, 'business exists', exists (select 1 from org where org.role = who.role), '' from who where role in ('3 brand', '4 agency')
  union all
  select o.role, v.name, coalesce(v.ok, false), v.detail
  from org o
  cross join lateral (values
    ('kind matches account', o.kind = split_part(o.role, ' ', 2), o.name || ' / ' || o.kind),
    ('member is owner', o.member_role = 'owner', o.member_role::text),
    ('approved', o.approval_status = 'approved', o.approval_status),
    ('about and category', o.about <> '' and coalesce(o.category, '') <> '', ''),
    ('area and phone', coalesce(o.area, '') <> '' and coalesce(o.phone, '') <> '', coalesce(o.area, '')),
    ('logo uploaded', o.logo_at is not null, ''),
    ('proof uploaded', o.proof_file_key is not null, '')
  ) v(name, ok, detail)
  where o.role in ('3 brand', '4 agency')
  union all
  select '5 campaign', c.title, c.status = 'published' and c.deadline >= current_date and c.cover_at is not null
      and (c.visit_on is null or ((c.submit_by is null or c.visit_on <= c.submit_by) and (c.post_by is null or c.visit_on <= c.post_by))),
    concat_ws(', ', g.name, c.status::text, 'apply by ' || c.deadline,
      case when c.cover_at is null then 'NO COVER' end,
      case when c.visit_on > c.submit_by or c.visit_on > c.post_by then 'DATES OUT OF ORDER' end)
  from campaigns c join agencies g on g.id = c.agency_id where c.id::text like 'd0000000-%'
  union all
  select '6 setup', 'cities listed', count(*) > 0, count(*)::text from list_options where kind = 'city'
  union all
  select '6 setup', 'categories listed', count(*) > 0, count(*)::text from list_options where kind = 'category'
)
select role, check_name, case when ok then 'OK' else 'MISSING' end as result, detail
from checks order by role, check_name;
