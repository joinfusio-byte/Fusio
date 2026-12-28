# Handoff

## Continuation prompt (paste into a new session with the project ZIP)
Continue my Fusio app from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, docs/ and CHANGELOG.md first.
Work through "Left to build" in order. Testing by me comes later. Give a ZIP of only new or edited files,
keep this file current, and keep replies short with PowerShell commands (Windows PowerShell 5.1).

## Done
Steps 2 to 5c, 5d (profile, agency, campaigns, communities, admin), 6 part 1 (rate limits, headers, review).
Pause and resume, question votes, accepted answers, blocking: automated checks passed (lint, typecheck, tests, build, browser tests). Not tried by hand or on Supabase.
Supabase: SQL up to 0011 applied. 0012 and 0013 not confirmed.

## Left to build
1. Run the checks and fix whatever fails.
2. Deployment: code prepared for Vercel; follow docs/13. Then domain, Resend (custom SMTP in Supabase), sign-up and password reset screens, shared rate limit.
3. docs/14: account deletion, privacy notice and terms (owner to supply business name and contact), backups, Content-Security-Policy. Also OpenAPI.

## Test later (owner)
- Lint, typecheck, tests, build, browser tests (see the commands in the last reply).
- Run packages/db/supabase/0012.sql, then 0013.sql (expect 21 tables).
- Pause and resume a campaign; vote, accept an answer, block and unblock.
- No browser tests yet for pause, votes, accepted answers, blocking, draft editing, filters, agency sign-up or admin buttons.
- First Vercel deployment: `/health`, real Supabase sign-in, then save a profile.
- Agency sign-up, verification and reports. Add yourself to platform_admins after the first connection.
- Communities as creator and agency, including report, pin and remove.
- Cleanup: unused community demo files (post.tsx, store.ts, joined.ts, community-data.ts, lib/community.ts and its test).
- Spot limit under load, screen reader, real phone.
- Supabase settings: Data API off, public sign-ups off, GitHub integration disconnected, test user added.
