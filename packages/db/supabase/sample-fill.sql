-- Fills the blank fields of the test accounts. Anything already entered is kept. Safe to re-run.
-- Run after sample-seed.sql, in the Supabase SQL Editor. Phones, Instagram handle, website and PAN digits are made up.
begin;
do $$
declare c uuid; org record; n int := 0;
begin
  select u.id into c from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'heslibk@gmail.com';
  if c is null then raise exception 'Creator account not found.'; end if;

  insert into user_contacts(user_id, phone) values (c, '+919000000501')
    on conflict (user_id) do update set phone = coalesce(nullif(user_contacts.phone,''), excluded.phone);
  update creator_profiles set
    instagram = coalesce(nullif(instagram,''), 'fusio.test.creator'),
    bio = coalesce(nullif(bio,''), 'Cafe visits, street food and weekend plans around the city.'),
    portfolio = coalesce(nullif(portfolio,''), 'https://example.com/portfolio'),
    languages = coalesce(nullif(languages,''), 'Tamil, English'),
    avg_views = coalesce(avg_views, 4200), engagement_rate = coalesce(engagement_rate, 3.8),
    reel_paise = coalesce(reel_paise, 350000), story_paise = coalesce(story_paise, 90000), post_paise = coalesce(post_paise, 200000)
  where user_id = c;

  for org in
    select distinct m.agency_id as id from agency_members m join auth.users a on a.id = m.user_id
    where lower(a.email) in ('kabsonkabilesh@gmail.com','kabeleshwas@gmail.com')
  loop
    n := n + 1;
    update agencies set
      about = coalesce(nullif(about,''), 'Local business working with creators on honest, clearly paid campaigns.'),
      category = coalesce(nullif(category,''), 'Food'),
      website = coalesce(nullif(website,''), 'https://example.com'),
      pan_last4 = coalesce(pan_last4, '0000')
    where id = org.id;
    insert into agency_contacts(agency_id, area, phone) values (org.id, 'Coimbatore', '+91900000060' || n)
      on conflict (agency_id) do update set
        area = coalesce(nullif(agency_contacts.area,''), excluded.area),
        phone = coalesce(nullif(agency_contacts.phone,''), excluded.phone);
  end loop;

  update campaigns set
    usage_rights = coalesce(nullif(usage_rights,''), 'The business may repost your content on its own pages for 90 days, with credit.'),
    visit_on = coalesce(visit_on, deadline + 1)
  where id::text like 'd0000000-%';

  -- Dates must run visit, then submit, then post. Repairs rows filled by the first version.
  update campaigns set visit_on = deadline + 1, submit_by = deadline + 5, post_by = deadline + 8
  where id::text like 'd0000000-%' and (visit_on > submit_by or visit_on > post_by);

  insert into circle_members(circle_id, user_id) select id, c from circles where slug in ('coimbatore','coimbatorelocalshops') on conflict do nothing;
  insert into campaign_circles(campaign_id, circle_id)
    select 'd0000000-0000-4000-8000-00000000c001', id from circles where slug = 'coimbatore'
    and exists (select 1 from campaigns where id = 'd0000000-0000-4000-8000-00000000c001') on conflict do nothing;
  insert into community_posts(id, circle_id, author_id, type, body)
    select 'd0000000-0000-4000-8000-00000000f001', id, c, 'question', 'Which cafes in the city have good light for morning shoots?' from circles where slug = 'coimbatore'
    on conflict (id) do nothing;
end $$;
commit;
-- true means the step is filled.
select a.email, ct.phone is not null as phone, p.instagram <> '' as instagram, p.bio <> '' and p.portfolio <> '' as about, p.reel_paise is not null as rates
from auth.users a join creator_profiles p on p.user_id = a.id left join user_contacts ct on ct.user_id = a.id where lower(a.email) = 'heslibk@gmail.com';
select a.email, g.name, g.kind, g.approval_status, g.about <> '' as about, g.pan_last4 is not null as pan, g.proof_file_key is not null as proof
from auth.users a join agency_members m on m.user_id = a.id join agencies g on g.id = m.agency_id where lower(a.email) in ('kabsonkabilesh@gmail.com','kabeleshwas@gmail.com');
