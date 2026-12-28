# Handoff

## Continuation prompt (paste into a new session with the project ZIP)
Continue my Fusio app from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, docs/ and CHANGELOG.md first.
Work through "Left to build" in order. Testing by me comes later. Give a ZIP of only new or edited files,
keep this file current, and keep replies short with PowerShell commands (Windows PowerShell 5.1).

## Done
Steps 2 to 5c, and 5d: creator profile, agency draft and publish.
Tables (migrations 0000-0009) exist on Supabase.

## Left to build
1. Database (new migration plus SQL file for the Supabase editor): campaign category, deliverables, follower range;
   saved campaigns; post pinning, removal, accepted answers, blocks; platform admins; agency verification.
2. API and screens: saved campaigns, communities (creator and agency), agency sign-up, admin with access control,
   draft editing, close campaign, reapply after closed, pause, filters.
3. Security: rate limits, review, OpenAPI.
4. Deployment: host for the API, replace the local /api rewrite, Cloudflare/Vercel, backups.

## Test later (owner)
- Real Supabase sign-in, then save a profile.
- App against the Supabase database (blocked on the office laptop).
- Spot limit under load on a real server, screen reader, install on a real phone.
- Supabase settings: Data API off, public sign-ups off, GitHub integration disconnected, test user added.
