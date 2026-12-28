# Handoff

## Continuation prompt (paste into a new session with the project ZIP)
Continue my Fusio app from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, docs/ and CHANGELOG.md first.
Work through "Left to build" in order. Testing by me comes later. Give a ZIP of only new or edited files,
keep this file current, and keep replies short with PowerShell commands (Windows PowerShell 5.1).

## Done
Steps 2 to 5c, 5d (profile, agency, campaigns, communities, admin), 6 part 1 (rate limits, headers, review), pause, votes, accepted answers, blocking.
Deployed on Vercel: API (project `fusio`, https://fusio-two.vercel.app) and web (project `fusio-web`), auto-deploy from main.
Supabase: migrations up to 0013 applied (20 tables). Run 0014.sql before pushing the account deletion code.
Confirmed by the owner on the live app: sign-in, save profile, platform admin, agency sign-up, verification, publish a campaign and see it on home.

## Left to build
1. Domain, Resend (custom SMTP in Supabase), shared rate limit.
2. Owner: a legal check of /privacy and /terms. Then backups and OpenAPI. Also closing an agency (an owner cannot delete their account yet).

## Test later (owner)
- Account deletion, CSP, /privacy, /terms and migration 0014: written but never run. Delete a spare account first and check that its Supabase user is gone.
- CSP: sign in, sign up and browse with the browser console open.
- Sign-up and password reset, after the URL settings in docs/13 and Resend.
- Second user: apply, review as agency, deliverables, mark as paid.
- Pause and resume a campaign; vote, accept an answer, block and unblock.
- Communities as creator and agency, including report, pin and remove.
- No browser tests yet for pause, votes, accepted answers, blocking, draft editing, filters, agency sign-up or admin buttons.
- Cleanup: unused community demo files (post.tsx, store.ts, joined.ts, community-data.ts, lib/community.ts and its test).
- Spot limit under load, screen reader, real phone.
- Supabase settings: Data API off, public sign-ups off, GitHub integration disconnected.

- Untested: applicant filters and comparison.
- Run 0017.sql before pushing. Untested: portfolio and rate card.
- Run 0016.sql before pushing. Untested: reviews.
- Run 0015.sql before pushing. Untested: Instagram username, campaign description, follower limit. Existing creators must save their profile again to add a username.
