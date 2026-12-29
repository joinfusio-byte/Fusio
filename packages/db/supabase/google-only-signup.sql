-- Lets new accounts be made only with Google. Existing email accounts still sign in.
-- Run this, then add the hook in the dashboard, then allow sign-ups (docs/13).
create or replace function public.before_user_created(event jsonb) returns jsonb
language plpgsql set search_path = '' as $$
begin
  if event->'user'->'app_metadata'->>'provider' = 'google' then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'New accounts are made with Google for now.'));
end;
$$;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.before_user_created(jsonb) from authenticated, anon, public;
select public.before_user_created('{"user":{"app_metadata":{"provider":"google"}}}') = '{}'::jsonb as google_allowed,
  public.before_user_created('{"user":{"app_metadata":{"provider":"email"}}}') ? 'error' as email_blocked;
