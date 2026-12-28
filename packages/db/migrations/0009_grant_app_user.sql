-- On Supabase the owner is not a superuser, so it needs the role before "set local role app_user" works.
grant app_user to current_user;
