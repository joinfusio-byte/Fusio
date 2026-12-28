-- Deny by default, then open only what is needed. The API must connect as app_user and set app.user_id.
create role app_user nologin;
--> statement-breakpoint
create function app_uid() returns uuid language sql stable as $$ select nullif(current_setting('app.user_id', true), '')::uuid $$;
--> statement-breakpoint
create function my_campaign(c uuid, roles agency_role[]) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from campaigns x join agency_members m on m.agency_id = x.agency_id where x.id = c and m.user_id = app_uid() and m.role = any(roles)) $$;
--> statement-breakpoint
create function may_contact(creator uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from applications a where a.creator_id = creator and a.status in ('Selected','Content Submitted','Approved','Paid') and my_campaign(a.campaign_id, '{owner,admin,member}')) $$;
--> statement-breakpoint
create function is_published(c uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from campaigns where id = c and status = 'published') $$;
--> statement-breakpoint
alter table users enable row level security;
--> statement-breakpoint
alter table user_contacts enable row level security;
--> statement-breakpoint
alter table creator_profiles enable row level security;
--> statement-breakpoint
alter table agencies enable row level security;
--> statement-breakpoint
alter table agency_members enable row level security;
--> statement-breakpoint
alter table campaigns enable row level security;
--> statement-breakpoint
alter table applications enable row level security;
--> statement-breakpoint
grant usage on schema public to app_user;
--> statement-breakpoint
grant select on user_contacts, campaigns, applications to app_user;
--> statement-breakpoint
grant insert on applications to app_user;
--> statement-breakpoint
create policy contact_read on user_contacts for select to app_user using (user_id = app_uid() or may_contact(user_id));
--> statement-breakpoint
create policy campaign_read on campaigns for select to app_user using (status = 'published' or my_campaign(id, '{owner,admin,member,viewer}'));
--> statement-breakpoint
create policy application_read on applications for select to app_user using (creator_id = app_uid() or my_campaign(campaign_id, '{owner,admin,member,viewer}'));
--> statement-breakpoint
create policy application_insert on applications for insert to app_user with check (creator_id = app_uid() and status = 'Applied' and is_published(campaign_id));
