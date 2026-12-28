-- No grants: app_user cannot read or write these tables.
alter table application_status_history enable row level security;
--> statement-breakpoint
alter table audit_logs enable row level security;
