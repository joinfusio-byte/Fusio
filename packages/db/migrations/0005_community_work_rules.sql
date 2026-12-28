-- No grants: only the API's service connection may use these tables.
alter table campaign_members enable row level security;
--> statement-breakpoint
alter table community_posts enable row level security;
--> statement-breakpoint
alter table community_comments enable row level security;
--> statement-breakpoint
alter table reports enable row level security;
--> statement-breakpoint
alter table deliverables enable row level security;
--> statement-breakpoint
alter table payments enable row level security;
--> statement-breakpoint
alter table notifications enable row level security;
