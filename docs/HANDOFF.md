# Handoff

## Continuation prompt (paste into a new session with the project ZIP)
Continue my Fusio app from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, docs/ and CHANGELOG.md first.
Work through "Left to build" in order. Testing by me comes later. Give a ZIP of only new or edited files,
keep this file current, and keep replies short with PowerShell commands (Windows PowerShell 5.1).

## Done
Steps 2 to 5c, and 5d: creator profile, agency draft and publish, campaign details, saved campaigns, communities, agency sign-up, admin.
Tables (migrations 0000-0009) exist on Supabase. 0010 and 0011 are applied. 0012 waits for the owner to run packages/db/supabase/0012.sql.

## Left to build
1. Database (new migration plus SQL file for the Supabase editor): (0010 done);
   votes, accepted answers, blocks; (0012 done).
2. API and screens:
   draft editing, close campaign, reapply after closed, pause, filters.
3. Security: rate limits, review, OpenAPI.
4. Deployment: host for the API, replace the local /api rewrite, Cloudflare/Vercel, backups.

## Test later (owner)
- Real Supabase sign-in, then save a profile.
- Run packages/db/supabase/0012.sql once (expect 19 tables).
- Agency sign-up, verification and reports.
- After the app first connects to Supabase: add yourself to platform_admins.
- Communities as creator and agency, including report, pin and remove.
- Cleanup: delete unused community demo files (post.tsx, store.ts, joined.ts, community-data.ts, lib/community.ts and its test).
- App against the Supabase database (blocked on the office laptop).
- Spot limit under load on a real server, screen reader, install on a real phone.
- Supabase settings: Data API off, public sign-ups off, GitHub integration disconnected, test user added.
