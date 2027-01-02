-- Repairs the two test businesses. Run in the Supabase SQL Editor, then run sample-fill.sql. Safe to re-run.
begin;
do $$
declare brand_user uuid; agency_user uuid; brand_org uuid; agency_org uuid;
begin
  select u.id into brand_user from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'kabsonkabilesh@gmail.com';
  select u.id into agency_user from public.users u join auth.users a on a.id = u.id where lower(a.email) = 'kabeleshwas@gmail.com';
  if brand_user is null or agency_user is null then raise exception 'Sign in once with the brand and agency accounts first.'; end if;
  if exists (select 1 from creator_profiles where user_id = agency_user) then raise exception 'The agency account has a creator profile, so it cannot own an agency.'; end if;

  select m.agency_id into brand_org from agency_members m join agencies g on g.id = m.agency_id where m.user_id = brand_user and g.kind = 'brand' limit 1;
  update agencies set name = 'Kovai Filter House' where id = brand_org and name = 'Kabs';

  select agency_id into agency_org from agency_members where user_id = agency_user limit 1;
  if agency_org is null then
    agency_org := 'd0000000-0000-4000-8000-00000000b002';
    insert into agencies(id, kind, name, about, category) values (agency_org, 'agency', 'Western Ghats Social', 'Local campaigns for shops, salons and studios.', 'Lifestyle') on conflict (id) do nothing;
    insert into agency_members(agency_id, user_id, role) values (agency_org, agency_user, 'owner') on conflict do nothing;
  end if;
  update agencies set approval_status = 'approved', verified_at = coalesce(verified_at, now()) where id = agency_org and kind = 'agency';

  -- The three agency campaigns were created under the brand. Move only those nobody has applied to.
  update campaigns c set agency_id = agency_org, brand_id = null
  where c.id in ('d0000000-0000-4000-8000-00000000c004', 'd0000000-0000-4000-8000-00000000c005', 'd0000000-0000-4000-8000-00000000c006')
    and c.agency_id = brand_org
    and exists (select 1 from agencies where id = agency_org and kind = 'agency')
    and not exists (select 1 from applications a where a.campaign_id = c.id);
end $$;
commit;
select c.title, g.name as run_by, g.kind from campaigns c join agencies g on g.id = c.agency_id where c.id::text like 'd0000000-%' order by c.title;
