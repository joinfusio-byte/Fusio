# Changelog

## 2026-12-28
- Step 5d, part 1: onboarding and profile save the creator profile (`PUT /me/creator-profile`), so a signed-in user can apply. The demo bio, languages, rate and statistics were removed from the profile screen. With `DATABASE_URL` empty, saved profiles are lost when the API restarts.
- Database tables (migrations 0000-0009) created on Supabase by the owner through the SQL Editor.
- Step 5c: email and password sign-in with Supabase Auth (`/login`, sign out). The API checks each token against the project's public keys. Tested against a stand-in server, not yet on Supabase.
- Step 5b confirmed on Windows by the owner.
- Step 5b: the API can save to the database in `DATABASE_URL` (`pnpm db:setup`, `pnpm api:supabase`), still with the stand-in login. Tested on local PostgreSQL 16, not yet on Supabase.
- Fixed (migration 0009): a non-superuser database owner could not switch to `app_user`.
- Step 4f confirmed on Windows by the owner (104 browser tests, 2 skipped).
- Step 5a: documented the Supabase settings and listed them in `.env.example`. The app does not read them yet.
- Creators submit content links through the API. Agencies approve or request changes with a note, then mark payments as paid (record only).
- Fixed: a resubmitted link could never move an application to Approved.
- Recorded the service accounts in docs/13. No service is connected to the app yet.
- Applications have an optional availability date and message.
- Filling the last spot closes the other waiting applications.
- Notifications now come from the API, including agency notifications for new and withdrawn applications. Applicants has a campaign picker.
- Renamed the product from CreatorHub to Fusio, including package names (@fusio/*) and the UI kit file.

## 2026-12-27
- Campaign list, campaign details, apply, My Campaigns (with withdraw) and applicants now use the API with the stand-in login. Data resets when the API restarts.
- The web server now listens on this computer only, so the stand-in login is not reachable from the network.
- Confirmed on Windows by the owner: step 4c, all 96 browser tests.
- UI kit components the screens use: step tracker, empty, loading and error states, notification items, filter chips and segmented tabs.
- Fixed: the confirm dialog's button had dark text on violet. Browser tests now check the open dialog.
- Accessibility: automated axe and keyboard checks for every screen; fixed low contrast on dark-theme violet and the Closed badge.
- Installable PWA: manifest, icons and an offline page. Pages and data are not cached.
- Demo screens: onboarding, saved campaigns, deliverables, notifications and admin queue (sample data, nothing saved, no admin access control).
- API endpoints for campaigns and applications, with request validation in the new packages/types. Sample data in memory only; screens do not use it yet.
- Stand-in login for local development (`DEV_LOGIN=1`); it refuses to start unless NODE_ENV is development or test.
- New migration 0006: row rules for API reads; applicants keep sight of closed campaigns.
- Data rules for community, deliverables, payment status and notifications (tested in memory, not used by the app yet).
- Application status service with permission checks, selection limit, status history and audit log (tested in memory, not used by the app yet).
- Phase 2 started: packages/db with schema, migrations, row-level security, permission rules, sample seed and in-memory Postgres tests. Not connected to the app or any hosted database.
- Web package marked as an ES module to remove the Node test warning.
- Added ESLint and Playwright journeys (desktop and phone); API no longer sends X-Powered-By.
- API: startup environment checks, error envelope, request IDs and JSON request logs, with tests.
- Docs: added proposed Phase 0 plan and conflict list; no product code.
- Applied Phase 0 decisions D1-D12 to docs and UI kit HTML.
- Added partial Phase 1 foundation (see docs/08 section 13).
- Added creator app shell, theme toggle, Lucide icons and self-hosted Inter / Plus Jakarta Sans.
- Added form, feedback, status-tracker and confirm-dialog components.
- Added /home campaign feed and campaign details with demo apply form (sample data, nothing saved), styled with the UI kit CSS. Fixed stretched badges.
- Added /my-campaigns and /profile with sample data (nothing saved).
- Added campaign community demo: /communities and /communities/[slug] (explicit join, announcements, discussion, Q&A, selected area, report/block). Sample data, nothing saved; access rules are UI-only.
- Matched the UI kit: icons in navigation and community posts, shorter composer, header alignment.
- Added agency community demo at /agency/community (announce, pin, answer, remove). Sample data, nothing saved.
- Added Communities to the creator nav and community access-rule tests.
- Added agency demo: /agency/new (live preview) and /agency/applicants (shortlist, select, reject). Sample data, nothing saved.
