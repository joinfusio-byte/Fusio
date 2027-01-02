-- Realistic test data tied to your own accounts. Paste into the Supabase SQL Editor.
-- First: run dummy-remove.sql, and sign in to the live app once with each account.
-- Invented businesses. IDs start with d0000000- so the Dummy badge shows and dummy-remove.sql removes them.
-- Safe to re-run. Existing profiles and businesses are kept; an existing business is marked approved.
begin;
do $$
declare
  admin_id uuid; creator_id_ uuid; brand_user uuid; agency_user uuid; brand_org uuid; agency_org uuid;
begin
  select u.id into admin_id from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'joinfusio@gmail.com';
  select u.id into creator_id_ from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'heslibk@gmail.com';
  select u.id into brand_user from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'kabsonkabilesh@gmail.com';
  select u.id into agency_user from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'kabeleshwas@gmail.com';
  if admin_id is null or creator_id_ is null or brand_user is null then
    raise exception 'Sign in to the app once with the admin, creator and brand accounts, then run this again.';
  end if;

  insert into list_options(kind,name) values ('city','Coimbatore'),('city','Tirupur'),('city','Salem'),('city','Erode'),('city','Chennai'),('category','Food'),('category','Beauty'),('category','Fashion'),('category','Lifestyle'),('category','Fitness') on conflict do nothing;
  insert into platform_admins(user_id) values (admin_id) on conflict do nothing;
  insert into creator_profiles(user_id,area,niche,followers,instagram,bio,languages,avg_views,engagement_rate,reel_paise,story_paise,post_paise)
    values (creator_id_,'Coimbatore','Food',12400,'','Cafe visits, street food and weekend plans around the city.','Tamil, English',4200,3.8,350000,90000,200000) on conflict (user_id) do nothing;

  -- Brand
  select agency_id into brand_org from agency_members where user_id = brand_user limit 1;
  if brand_org is null then
    brand_org := 'd0000000-0000-4000-8000-00000000b001';
    insert into agencies(id,kind,name,about,category) values (brand_org,'brand','Kovai Filter House','Neighbourhood cafe known for filter coffee and tiffin.','Food') on conflict (id) do nothing;
    insert into agency_members(agency_id,user_id,role) values (brand_org,brand_user,'owner') on conflict do nothing;
  end if;
  update agencies set approval_status = 'approved', verified_at = coalesce(verified_at, now()) where id = brand_org;

  -- Agency, only if the fourth account has signed in. Otherwise the brand runs every campaign.
  if agency_user is not null then
    select agency_id into agency_org from agency_members where user_id = agency_user limit 1;
    if agency_org is null then
      agency_org := 'd0000000-0000-4000-8000-00000000b002';
      insert into agencies(id,kind,name,about,category) values (agency_org,'agency','Western Ghats Social','Local campaigns for shops, salons and studios.','Lifestyle') on conflict (id) do nothing;
      insert into agency_members(agency_id,user_id,role) values (agency_org,agency_user,'owner') on conflict do nothing;
    end if;
    update agencies set approval_status = 'approved', verified_at = coalesce(verified_at, now()) where id = agency_org;
  end if;

  insert into campaigns(id,agency_id,brand_id,title,area,city,category,description,deliverables,min_paise,max_paise,spots,deadline,post_by,submit_by,pay_within_days,min_followers,max_followers,pay_type,barter,status)
  select v.id::uuid, o.org, case when a.kind = 'brand' then o.org end, v.title, v.area, v.city, v.category, v.about, v.work,
    v.lo, v.hi, v.spots, current_date + v.days, current_date + v.days + 8, current_date + v.days + 5, 7, 3000, 100000, v.pay, v.barter, 'published'
  from (values
    ('d0000000-0000-4000-8000-00000000c001',false,'Filter coffee mornings','RS Puram','Coimbatore','Food','Show your morning visit: the coffee being made and what you ordered.','1 Reel + 2 Stories',300000,600000,5,21,'paid',''),
    ('d0000000-0000-4000-8000-00000000c002',false,'Weekend tiffin review','Gandhipuram','Coimbatore','Food','Visit on a weekend and review the breakfast menu honestly.','1 Reel',200000,400000,3,18,'paid',''),
    ('d0000000-0000-4000-8000-00000000c003',false,'Cafe visit for two','Perundurai Road','Erode','Lifestyle','Come with a friend and share the visit.','1 Reel + 2 Stories',0,0,4,16,'barter','a meal for two worth Rs 800'),
    ('d0000000-0000-4000-8000-00000000c004',true,'Festive collection try-on','Avinashi Road','Tirupur','Fashion','Style three outfits from the new collection.','1 Reel + 3 Stories',400000,800000,4,28,'paid',''),
    ('d0000000-0000-4000-8000-00000000c005',true,'Salon makeover story','Anna Nagar','Chennai','Beauty','Before and after of a hair or skin session.','1 Reel + 2 Stories',350000,700000,3,24,'paid',''),
    ('d0000000-0000-4000-8000-00000000c006',true,'30 day fitness start','Fairlands','Salem','Fitness','Document your first week at the studio.','2 Reels',250000,500000,2,30,'paid','')
  ) v(id,by_agency,title,area,city,category,about,work,lo,hi,spots,days,pay,barter)
  cross join lateral (select case when v.by_agency then coalesce(agency_org, brand_org) else brand_org end as org) o
  join agencies a on a.id = o.org
  on conflict (id) do nothing;

  -- One waiting application, so the brand has something to act on.
  insert into applications(id,campaign_id,creator_id,quote_paise,message,available_on,terms_accepted_at)
    values ('d0000000-0000-4000-8000-00000000a001','d0000000-0000-4000-8000-00000000c001',creator_id_,450000,'I visit RS Puram often and can shoot this week.',current_date + 5,now()) on conflict do nothing;
end $$;
commit;
select c.title, c.city, a.name as run_by, c.deadline from campaigns c join agencies a on a.id = c.agency_id where c.id::text like 'd0000000-%' order by c.title;
