# Handoff history (to 31 December 2026)

Old notes, kept for reference. They may be out of date. Current state: ../HANDOFF.md.

## Readiness pass (31 December 2026, not typechecked, linted, built or run)
- Done: legal drafts, PR menu link, new browser tests, two next-step buttons. No SQL.
- The PR menu link shows only with Supabase sign-in, so browser tests do not cover it. Check by hand.
- Phone polish was done from code only, without screenshots.
- Before real users: lawyer check, accountant check of the invoice, Vercel Pro and Supabase Pro (paid, owner decides).
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Here are my test results and phone screenshots: [paste]. Fix only the failures and confusing screens, without weakening rules or skipping tests. Do not run tests yourself."

## Batch 3 written (31 December 2026, not typechecked, linted, built, run or tried)
- Built as docs/18-passport-tools-proposal.md, approved. Changes: invoices.from_name added; PR sees no rating.
- **Run packages/db/supabase/0046.sql (and 0045.sql if not done) before pushing.** Restart the local API after pulling.
- A typecheck and lint were started and stopped at the owner's request. No result.
- The owner's results for Batches 0 to 2 were not received, so no failures were fixed.
- Open: lawyer check on the public media kit wording in /privacy; accountant check on the invoice layout (no HSN/SAC, place of supply or CGST/SGST split).
- "Paid on time" measures the brand's marked payment, not the creator's delivery.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Here are my typecheck, lint, test, build, e2e and screen results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Batch 3 proposed (31 December 2026, documents only)
- Batch 2: owner's pnpm build passed. Lint, unit tests, browser tests and hand-check results not received.
- Not pushed as far as known. Run packages/db/supabase/0045.sql before pushing.
- docs/18-passport-tools-proposal.md. Waiting for approval and three decisions.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, CHANGELOG.md and docs/18-passport-tools-proposal.md. My decisions: [answers]. Build Batch 3 only. Do not run tests yourself."

## Batch 2 - Circles (31 December 2026, written, not run)
- Built as docs/17-circles-proposal.md, approved by the owner.
- **Run packages/db/supabase/0045.sql before deploying.** Restart the local API after pulling.
- Not verified: lint, typecheck, unit tests including the new circles test, browser tests, screenshots. No API or browser tests for circles.
- Signed-in admins see circle posts in the creator app only if that account is also signed in there. Admins can always remove posts from the report queue.
- Next is Batch 3 (Work Passport, media kit, invoice, Instagram). Propose the schema first.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Here are my test results: [paste]. Fix only the failures, then propose the Batch 3 schema and wait. Do not run tests yourself."

## Batch 2 proposed (31 December 2026, documents only)
- Owner reports the app works on the local run after Batches 0 and 1. Lint, typecheck, tests, build and e2e results not received.
- docs/17-circles-proposal.md. Waiting for approval of the schema and three decisions.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, CHANGELOG.md and docs/17-circles-proposal.md. My decisions: [answers]. Build Batch 2 only. Do not run tests yourself."

## Batch 1 - remaining Soft Pop parts (31 December 2026, written, not run)
- Owner asked to continue and test at the end. Batch 0 is also untested.
- Kept from earlier owner decisions, against the new brief: dark mode (brief says light only) and the creator top header (brief says desktop sidebar).
- "Add your Instagram" links to the profile. It is not an OAuth connection (Batch 3).
- Not done: a screen-by-screen check for one clear next step (only creator Home), agency menu grouping, sticky summary rails beyond existing ones, screenshots.
- The account menu shows only with Supabase sign-in, so the browser tests (stand-in login) do not cover it.
- Next is Batch 2 (Circles): propose the smallest schema first and wait for approval.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Start Batch 2 (Circles): propose the smallest schema and wait for approval. Do not run tests yourself."

## Batch 0 - PR layer check (31 December 2026, written, not run)
- Checked by reading the code only. API, permissions and schema needed no change. No SQL.
- Fixed: sheet columns, inline edit, budget bar, lost form input on a failed add, unsaved values looking saved, PR account menu.
- Not verified: lint, typecheck, build, tests, the flow itself, screenshots at desktop and phone.
- Open: a PR who leaves the PR screens has no menu link back to /pr. A creator's data download does not include shortlist rows about them (lawyer check).
- Waiting for the owner's results and approval before Batch 1. Batches 1 and 2 of the new brief overlap earlier work; the brief says light only, but the owner earlier chose to keep dark mode.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, CHANGELOG.md and docs/16-pr-shortlist-proposal.md. Here are my Batch 0 results: [paste]. Fix only the failures, without weakening rules or skipping tests. Then stop. Do not run tests yourself."

## PR invite after sign-in (31 December 2026, written, not run)
- apps/web/lib/role.ts and apps/web/app/(app)/pr/join/page.tsx. No SQL.
- To check by hand with a second Google account: open an invite signed out, tap Sign in first, then Accept invite.

## PR tests and linking on Confirm (31 December 2026, written, not run)
- Done: API, browser and database tests for PR; Confirm links admin-checked Instagram rows. No SQL.
- This replaces the "Missing: API and browser tests" and "stays Needs to join Fusio" notes below.
- Open: a new PR has to open the invite link again after first sign-in. Lawyer check on shortlist data.

## Batch 2 review (31 December 2026)
- Owner's run before this review: lint, typecheck, unit, database and API tests and e2e (91 desktop, 94 phone) passed.
- Fixed: PR access to a taken-down campaign. Not run.
- Open: run 0044.sql, then commit and push Batch 2.
- Missing: API and browser tests for PR.
- Gap: an Instagram-only row stays "Needs to join Fusio" after that person joins. PR has to remove and add it again, then it needs approval again.
- Gap: a new PR has to open the invite link again after first sign-in.
- Lawyer check: a creator's data download does not include shortlist rows written about them.

## Proxy resets and CI (31 December 2026, written, not run)
- Owner's run: lint and build passed, desktop 91 passed, phone 93 passed and 1 failed (status tracker, dark).
- Likely cause: ECONNRESET between the web proxy and the API. Fix in apps/api/src/main.ts, not yet confirmed by a run.
- Browser tests are local only now (removed from .github/workflows/ci.yml).
- The owner's build has PR screens (/pr, /pr/join, /agency/pr) that were not in the ZIP used for this fix. Check what Batch 2 covers before more work.
- Open: Vercel commit and status, phone and desktop visual check.

## Desktop browser run and fixes (31 December 2026)
- Owner's run: 87 passed, 4 failed (duplicate search box on Home). The phone run was not reached.
- Fixed the duplicate, the lint warning and the metadataBase warning. Not run.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Here are my lint and e2e results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Owner's run (31 December 2026)
- Batch 1 and 2: lint (no errors), typecheck, unit, database and API tests and build passed.
- Still open: browser tests (port 4000 was in use), 0044.sql, push, Vercel status, phone and desktop check.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Here are my e2e, SQL, Vercel and visual results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Batch 2 written (31 December 2026, not built or run)
- Approved: invite link, commission on top of quote, confirm only selects applied creators, CSV. See docs/16-pr-shortlist-proposal.md.
- **Run packages/db/supabase/0044.sql before pushing.**
- Differs from the proposal: owner or admin alone can set PR on a draft; no API or browser tests yet.
- Known gaps: PR must open the invite link again after first sign-in. Local dev picker has no role-free user, so test PR with a second Google account. Privacy wording needs a lawyer.
- Batch 1 is still not verified.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, CHANGELOG.md and docs/16-pr-shortlist-proposal.md. Batch 2 is written but not run. Here are my results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Batch 2 proposed (31 December 2026, no code)
- docs/16-pr-shortlist-proposal.md. Waiting for decisions A to D.
- Batch 1 is still not verified: the owner's lint, typecheck, build, e2e, Vercel status and screenshots were not received.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md, CHANGELOG.md and docs/16-pr-shortlist-proposal.md. My Batch 1 results: [results]. Fix those first. My decisions A to D: [answers]. Then build Batch 2 only. Do not run tests yourself."

## Batch 1 finished for now (31 December 2026, written, not built or run)
- Owner decided: keep dark mode and keep the top header (no creator sidebar).
- Not verified: no screenshots, no per-screen check for one clear next step, header width at 1280px.
- Next is Batch 2 (PR role and shortlist sheet). Propose the schema first and wait for approval.

## Batch 1, part 1 (31 December 2026, written, not built or run)
- Code: apps/web/app/(app)/create-sheet.tsx, soft.css, nav.tsx. No SQL.
- Not done: app-wide headline and spacing polish, deal card changes, desktop sidebar and top search, screenshots.
- Waiting for the owner: the brief says light only, but the app and its tests have dark mode. It also asks for a desktop sidebar, but creators have the approved top header.
- Check Vercel shows the latest commit for both fusio and fusio-web before testing live.

## Desktop browser run (30 December 2026)
- Owner's CI run: 85 passed, 6 failed (accessibility only). Fixes written, not re-run. The phone run was not reached.

## Screen-shaped skeletons (30 December 2026, written, not built or run)
- Code: apps/web/app/(app)/page-skeleton.tsx. Add a row there for a new screen.
- Owner to do: lint, typecheck, build, e2e. Then on a slow connection check each screen at 390px and 1440px for jumps. Sizes are estimates. The "/" opening check also uses the default shape.

## Page 8 (30 December 2026, written, not built or run)
- No SQL. Owner to do: lint, typecheck, build, test, e2e. Then at 390px and 1440px, compare /brand, /agency/new and /agency/new#yours with the approved preview: save, edit, publish (verified and unverified, viewer), pause, resume, close, share.
- Kept from the app where the preview differs: Area and Usage rights are text boxes, Visit is a date, limits are unchanged (title 120, spots 1000, pay days 0-180), no apply-by before post-by rule, no editing or extending a published campaign, share only when published, header and phone bar unchanged.
- Left out as unproven: "Takes about 5 minutes" and the claim that small campaigns usually fill.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Page 8 is written but not built or tested. Here are my results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

- To check (not run): header signed in and guest, account menu Theme and For agencies, Home and Discover cards at 360px and 1440px, light and dark.

- To check (not run): header at 360px, 800px, 1440px and wide screens, light and dark, signed in, guest, agency and admin. Scroll Home and check the right rail.

- To check (not run): run e2e a11y after the link underline change, and look at the campaign page and footer on a phone.

## Skeleton and tab switching (30 December 2026, written, not built or run)
- Owner to do: lint, typecheck, build, e2e. Then on a phone switch bottom tabs, campaign tabs and Edit/Preview, and check sign in and sign out.

- To check (not run): at 360px and 402px, tap each bottom tab: highlight fits the name, moon icon is centred.

## Header and phone bar (30 December 2026, written, not built or run)
- Owner to do: lint, typecheck, build, e2e. Then click through every page at 390px, 800px and 1440px, creator, agency and admin, light and dark: header stays put, no shake, bar labels fit at 360px.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Page 7 and the header and phone bar change are written but not built or tested. Here are my results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Page 7 (30 December 2026, written, not built or run)
- Owner to do: lint, typecheck, build, e2e. Then at 390px and 1440px, light and dark: save, photo change and remove, tap each missing chip, preview, copy link.
- Differs from the approved preview: languages stay a text box (no chips), portfolio stays one box (no "Add link"), no past collaborations (no data), account links and the header are as before, completeness uses the existing calculation.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Page 7 is written but not built or tested. Here are my results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Browser tests (30 December 2026)
- 0043.sql is applied (a second run reported the column already exists). Lint passes with one older warning.
- Desktop: 89 passed, 2 failed, both fixed but not re-run. Phone run not reached. Next: pnpm e2e, then push and check on a phone.

## Page 6 test run (30 December 2026)
- Owner's run: typecheck, tests and build passed. Lint failed on one unused import, now fixed but not re-run. One older warning remains in profile/form.tsx.
- Browser tests not run: port 4000 was in use. Still to do: lint, e2e, run 0043.sql if not done, push, phone check.

## Page 6 (30 December 2026, written, not built or run)
- /my-campaigns, /saved, /deliverables, /notifications follow the approved preview. Shared code in apps/web/app/(app)/p6/.
- **Run packages/db/supabase/0043.sql before pushing** (campaigns.submit_by).
- Added after the first pass: submit-by date, mark one notification read, preview phone bar on every creator page.
- Owner to do: lint, typecheck, build, test, e2e. Then check 390px and 1440px, light and dark, signed in and guest, against the preview.
- Still differs from the preview: saved pay is a range (campaigns have a minimum and maximum); no "closing soon" or "new matching campaigns" notifications (they need a scheduled job); the header keeps the theme button and account menu; page width is 880 as asked.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Page 6 is written but not built or tested. Here are my results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Page 5 (30 December 2026, built, not tested)
- /campaigns/[slug] and the apply sheet follow the approved preview. No SQL to run.
- Owner to do: lint, typecheck, test, build and e2e. Then on a phone: apply to a real campaign, a barter one, and as a guest from a shared link.
- Not checked: the real API and Supabase sign-in on this page, keyboard and focus, inline errors, sending, dark mode, widths other than 1440 and 390, a real phone, screen reader.
- Open: header ("For agencies", theme button, F mark) and floating bottom menu differ from the preview. "Create account" does not return to the campaign after sign-up.
- Next session: "Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. Page 5 is built but not tested. Here are my results: [paste]. Fix only the failures, without weakening rules or skipping tests. Do not run tests yourself."

## Follower check (30 December 2026, not run)
- Owner reported the Page 4 tests good.
- Next: run 0042.sql, then lint, typecheck, test, build and e2e. Check admin Checks tab, creator profile and applicant cards on a phone.
- Later idea: optional official Instagram connect (needs Meta App Review and Business Verification).

## Page 4 (30 December 2026, not built or run)
- /home and /discover follow the approved preview. Next: lint, typecheck, build, e2e, then check 390px and 1440px, signed in and guest, light and dark.
- Kept from the app: dark mode, pay ranges, real dates and cities, ?area= links, City starting at All cities. No chat badge (no unread count).
- Open: "brands shortlist complete profiles first" has no rule in code. apps/web/app/(app)/home/new-here.tsx is now unused.

## Continuation prompt (paste into a new session with the project ZIP)
Continue my Fusio app from the attached ZIP. Read first: CLAUDE.md, docs/HANDOFF.md, docs/ and CHANGELOG.md.
Latest: first screen at "/" reordered and role switch fixed for three choices (30 December 2026, first screen not built or run). Check "/" at 390px and 1280px, light and dark. Also check the Google button on phone sign-in, which looked cut off once.
To test: install admin from /admin, then creator from /, on an Android phone (remove both first).
Newest UX work: Batch 1 written, unverified. Check 360, 390, 430 and 1280px; guest routes; publish validation; support@fusio.in receives mail.
Newest UX work: Batch 2 written, unverified. API tests timed out on the owner laptop and one invite test failed with ROLE_TAKEN: both open.
Newest: brand type added. Run 0040.sql before pushing.
Newest: Batch 3 written. To check by hand: widths, dark mode, keyboard only, tab titles.
Latest: separate creator, agency and admin sign-in screens (untested).
Before it: separate admin sign-in (untested). Check: creator stays signed in on /home while /admin uses the admin account, and each sign out.
Added address https://fusio-admin.vercel.app (Vercel and Google Console), optional.
Newest: Admin phone menu icon and spacing, and tab icon (untested).
Latest (30 December 2026): fixed the web-push import in apps/api/src/push.ts after Admin got 500 (untested). Check /health after the push. Confirm 0039.sql has been run.
State (30 December 2026): live on Vercel (API https://fusio-two.vercel.app, web https://fusio-web.vercel.app). Every push to main deploys both.
Browser test skips removed (30 December 2026, owner's run: 179 passed). Run desktop and phone separately (pnpm e2e does).
Also newest: short applicant cards, Admin tabs, creator or agency choice on /home, docs/04 updated (untested).
Newest (not built, typechecked, run or tried): own controls in place of browser ones, creator or agency choice at "/" before sign-in, compact layout (no migration). Next: owner runs lint, typecheck, build and browser tests, then looks at it on a phone and laptop.
Before that (not built, run or tried): /welcome asks new people to choose creator or agency after sign-in.
Before that: /health/address, docs/15 lawyer pack, cleanup of docs/11, 13 and 14, and privacy and terms wording for Google-only sign-in are pushed (3c1b8a8). Test results were not reported. The owner confirmed both address links show the same address (30 December 2026), so the visitor limit needs no fix. Next: lawyer check.
Before that: launch limit of 50 creators and 50 agencies, changeable in Admin. Tests passed, pushed, and the owner checked Admin > Places on the live app (30 December 2026).
Earlier: Google-only sign-up and sign-in. The owner confirmed it on the laptop, and on the live app for the admin and agency accounts. Sign-up hook enabled. Only platform admin: joinfusio@gmail.com.
Confirmed by the owner: Supabase Email provider is off; GitHub ci is green.
The database password was exposed in a chat on 30 December 2026, then reset; Vercel `fusio` DATABASE_URL updated.
SQL up to 0038 applied. 0032 check closed.
Not built: payments, store mobile app, AI matching, advanced analytics (later). Featured listings are free; paid ones wait for payments.
Skipped by my choice: email notifications and settings, local backup and restore check. Do not build them.
Live checks (featured, take-down, cities and categories, Instagram check, WhatsApp preview, Share on phone, live post link, post-by reminders): the owner reported them done on 30 December 2026.
On: GOOGLE_SIGNIN (with GOOGLE_CLIENT_ID). Off: SEARCH_INDEXING (docs/13). Leave EMAIL_SIGNUP unset.
Before real users: lawyer check, Vercel Pro (Hobby is for non-commercial use), Supabase Pro (daily backups, no pausing). Custom email is needed only if email sign-up opens again. The repo is private.
How to work: just edit files, I run the tests, only for what changed. ZIP of only new or edited files with a new name. SQL in packages/db/supabase/, run before pushing. Update docs, CHANGELOG.md and HANDOFF.md. Say what is untested. Plain hyphens in code. Short replies, PowerShell 5.1 commands. Ask before any new service or cost. Keep undo commands separate. Give me the next-session prompt in every reply.
Company laptop, proxy 127.0.0.1:3128, folder C:\Users\bxe1cob\Desktop\fusio. Never ask me to paste passwords, keys or connection strings. This laptop cannot reach the database, so local testing uses test users or in-memory data (docs/13). No direct database access: npx supabase@latest db query --remote -f packages\db\supabase\<file>.sql

## Done
Steps 2 to 5c, 5d, 6 part 1, pause, votes, accepted answers, blocking. Then: sign-up and password reset screens, account deletion, privacy notice and terms (drafts), Content-Security-Policy, Instagram username, campaign description, follower limit, applicant filters and comparison, reviews, portfolio and rate card.
Deployed on Vercel: API (project `fusio`, https://fusio-two.vercel.app) and web (project `fusio-web`), auto-deploy from main.
Supabase: migrations up to 0017 applied; 0018 (moderation) applied and pushed (3707d5c) on 29 December 2026.
On 29 December 2026 the owner ran, on Windows: lint, typecheck, tests (35 passed), build and browser tests (119 passed, 5 skipped).
Confirmed by the owner on the live app: sign-in, save profile, platform admin, agency sign-up, verification, publish a campaign and see it on home.

## Live checks, 29 December 2026
- 0022 and 0023 applied; main pushed up to 51868e9; API health ok. Vercel deployment version not reported.
- Owner reported working on the live app: sign-up and email link, profile save, sign-in, password reset, campaign apply to review, report, suspend and restore, team invite and removal, data export. This replaces "untested" below for these.
- Not yet tried live: closing an agency, account deletion, pause, votes, accepted answers, blocking, 60-writes limit, server error list, real phone, screen reader.
- Public sign-up stays off until custom email (Resend and a domain) is set up.

## Built after the live checks (untested)
Saved, notifications and both deliverables lists use cursor paging and load up to 500 items. No migration.

Admin activity log (last 50 actions, no filters or paging) built, untested. No migration. The owner replied "done" to the paging run and push steps.

Home feed puts matching campaigns first (followers, niche, area), sorted in the browser over up to 500 items. Untested. Run results for the activity log were not reported.

Bulk shortlist and reject (up to 30, one request each, stops at the first refusal) built, untested. Run results for the home feed order were not reported.

Paging, activity log, home feed order and bulk actions are committed and pushed (7058fa2). Test results for them were not reported.

Agency dashboard at /agency (up to 50 campaigns) built, untested. No migration.

Agency profile (About and website) built, untested. **Migration 0024: run packages/db/supabase/0024.sql before pushing.** The text is not reviewed before it shows and cannot be reported. The owner replied "done" to the dashboard steps.

Agency profiles can be reported and cleared, built, untested. **Migration 0025: run packages/db/supabase/0025.sql before pushing.** Profiles still show without prior review. The owner replied "done" to the agency profile steps.

Creator languages built, untested. **Migration 0026: run packages/db/supabase/0026.sql before pushing.** The owner replied "done" to the agency report steps.

## Next
29 December 2026: creator photo upload built on Cloudflare R2, not yet run. **Run packages/db/supabase/0028.sql before pushing.** Owner to set up the bucket and four Vercel settings (docs/13), then try it.
Owner to do: make the public GitHub repository private.
Remaining in docs/11 section 12: tested backups.

## Left to build
Built, untested: application count and agency paid count on the campaign page (self-marked payments, not verified). No migration.

Built, untested (migration 0023, run before pushing): usage rights, payment days, delivery days and terms acceptance. Payment days are shown, not tracked or enforced.

Owner ran tests (all tasks passed), pushed 3ba67d6 and confirmed 0020 and 0021 are applied.
Built, untested (migration 0022, run before pushing): suspend the author of reported content, and lift it, in Admin.

Added packages/db/test/recent.test.js (not yet run): reply moderation and notification, team invites, export, agency closing. Still untested by automation: review reporting, shared limit, dates, long lists and the new screens.

Built, untested (migration 0021, run before pushing): team invite links, member list and removal at /agency/team. No role changes yet; remove and re-invite.

Built, untested: campaign, application and applicant lists now load every page, up to 500 items.

Built, untested (migration 0020, run before pushing): campaign city, visit date and posting date. City is shown only, not filtered.

29 December 2026: owner applied 0018 and 0019, pushed (17eacdd) and saw /health ok. Browser tests for these were not reported.
Built, untested: reply and announcement notifications (no migration). OpenAPI is skipped until something other than our web app uses the API.

Built, untested (migration 0019): shared write limit, server error list in Admin (no alerts), manual backup script (no restore yet). Still open: restore, alerts, OpenAPI, docs/11 section 12.

1. (Built, untested: report and remove replies and reviews.)
2. (Built, untested: closing an agency, data export.) Backups, error monitoring, shared rate limit, OpenAPI.
3. Remaining gaps against the product docs: docs/11 section 12.
4. When the owner wants email: domain and Resend (custom SMTP in Supabase).

## Owner to do
- Legal check of /privacy and /terms.
- Confirm the proposed decisions in docs/10.
- Supabase settings: Data API off, GitHub integration disconnected. Sign-ups stay on, limited to Google by the Before User Created hook.

## Test later (owner, on the live app)
Older list. Items here were not confirmed one by one; the email sign-up and password reset items no longer apply.
- Security policy: sign out and in, and open Admin, with the Console open. (Photo removal on Profile showed no errors.)
- On a phone, Discover: open Filters, scroll the sheet, type a pay amount with the keyboard up, close by button and by tapping outside.
- Admin shows Numbers, and they match what you know.
- After the push, GitHub > Actions > alerts > Run workflow. It should pass. Turn on email for failed workflows in GitHub notification settings.
- Run 0032.sql before pushing. Create a campaign, post and reply once each and check there is one of each. With the network off, press Post, turn it on and press again.
- Run 0019.sql before pushing. Run scripts/backup.ps1 and open the file. Admin shows Recent server errors. More than 60 writes in a minute gives 429.
- Download my data; close a spare agency (blocked while approved work is unpaid), then delete that account.
- Report a reply and a review; remove one and dismiss one in Admin; agency removes a reply. Removed reviews leave the average.
- Delete a spare account and check that its Supabase user is gone.
- Sign-up and password reset, after the URL settings in docs/13.
- Second user: apply, review as agency, deliverables, mark as paid, then reviews from both sides.
- Instagram username, description, portfolio, rates, filters and comparison.
- Pause and resume; vote, accept an answer, block and unblock; communities with report, pin and remove.
- Sign in and browse with the browser console open (Content-Security-Policy).
- Spot limit under load, screen reader, real phone.

## Known gaps in testing
Applicant filters and comparison have unit and browser tests (passed). API tests cover removing reviews and the Instagram and description fields (passed); no browser test covers them. Account deletion, portfolio, rates and reviews have API tests (all passed). The follower limit is covered by an API test. Browser tests for pause, votes, accepted answers and blocking pass. Browser tests for draft editing, agency sign-up and admin buttons pass. A browser test that a suspended account is stopped passes; it uses the stand-in login, so suspension with real Supabase sign-in has no automated test.

## Cleanup
Unused community demo files removed; build and tests passed afterwards.
