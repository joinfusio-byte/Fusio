-- Reads needed by the API. security definer functions avoid policies calling each other in a loop.
create function applied_to_mine(creator uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from applications a where a.creator_id = creator and my_campaign(a.campaign_id, '{owner,admin,member,viewer}')) $$;
--> statement-breakpoint
create function have_applied(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from applications where campaign_id = c and creator_id = app_uid()) $$;
--> statement-breakpoint
grant select on users, creator_profiles, agencies, agency_members to app_user;
--> statement-breakpoint
create policy user_read on users for select to app_user using (id = app_uid() or applied_to_mine(id));
--> statement-breakpoint
create policy profile_read on creator_profiles for select to app_user using (user_id = app_uid() or applied_to_mine(user_id));
--> statement-breakpoint
-- Agencies hold only a name today. Narrow this if private columns are added.
create policy agency_read on agencies for select to app_user using (true);
--> statement-breakpoint
create policy membership_read on agency_members for select to app_user using (user_id = app_uid());
--> statement-breakpoint
create policy campaign_read_applicant on campaigns for select to app_user using (have_applied(id));
