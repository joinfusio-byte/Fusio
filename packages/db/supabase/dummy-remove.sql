-- Remove Fusio dummy seed rows only. Circles themselves stay (they may pre-date dummy seed).
-- WARNING: real interactions with dummy campaigns/posts (applications, saves, reports) are
-- deleted too, because they point at dummy rows. Run before inviting real users, or accept that loss.
begin;
delete from reports where reporter_id::text like 'd0000000-%' or post_id::text like 'd0000000-%' or comment_id::text like 'd0000000-%' or review_application_id in (select id from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%') or agency_id::text like 'd0000000-%' or photo_of::text like 'd0000000-%' or cover_of::text like 'd0000000-%';
delete from user_blocks where blocker_id::text like 'd0000000-%' or blocked_id::text like 'd0000000-%';
delete from push_subscriptions where user_id::text like 'd0000000-%';
delete from platform_admins where user_id::text like 'd0000000-%';
delete from idempotency_keys where user_id::text like 'd0000000-%';
delete from notifications where id::text like 'd0000000-%' or user_id::text like 'd0000000-%';
delete from community_comments where id::text like 'd0000000-%' or author_id::text like 'd0000000-%';
delete from post_votes where user_id::text like 'd0000000-%' or post_id::text like 'd0000000-%';
delete from community_posts where id::text like 'd0000000-%' or author_id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%';
delete from circle_members where user_id::text like 'd0000000-%';
delete from campaign_circles where campaign_id::text like 'd0000000-%';
delete from campaign_members where campaign_id::text like 'd0000000-%' or user_id::text like 'd0000000-%';
delete from saved_campaigns where campaign_id::text like 'd0000000-%' or user_id::text like 'd0000000-%';
delete from pr_rows where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%';
delete from pr_assignments where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%';
delete from reviews where application_id in (select id from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%') or agency_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%';
delete from agency_invoices where agency_id::text like 'd0000000-%' or brand_id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%';
delete from invoices where creator_id::text like 'd0000000-%' or application_id in (select id from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%');
delete from payments where application_id in (select id from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%');
delete from deliverables where application_id in (select id from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%');
delete from application_status_history where application_id in (select id from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%');
delete from applications where id::text like 'd0000000-%' or campaign_id::text like 'd0000000-%' or creator_id::text like 'd0000000-%';
delete from campaigns where id::text like 'd0000000-%' or agency_id::text like 'd0000000-%';
delete from agency_invites where agency_id::text like 'd0000000-%';
delete from agency_contacts where agency_id::text like 'd0000000-%';
delete from agency_members where agency_id::text like 'd0000000-%' or user_id::text like 'd0000000-%';
delete from agencies where id::text like 'd0000000-%';
delete from instagram_links where user_id::text like 'd0000000-%';
delete from creator_profiles where user_id::text like 'd0000000-%';
delete from user_contacts where user_id::text like 'd0000000-%';
delete from audit_logs where actor_id::text like 'd0000000-%';
delete from users where id::text like 'd0000000-%';
commit;
select (select count(*) from users where id::text like 'd0000000-%') as dummy_users_left, (select count(*) from campaigns where id::text like 'd0000000-%') as dummy_campaigns_left;
