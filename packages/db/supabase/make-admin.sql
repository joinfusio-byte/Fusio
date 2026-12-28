-- Makes one person a platform admin. Sign in to the app once first, then run this in the Supabase SQL Editor.
insert into public.platform_admins (user_id)
select u.id from public.users u join auth.users a on a.id = u.id
where a.email = 'joinfusio@gmail.com'
on conflict do nothing;
select count(*) as admins from public.platform_admins;
