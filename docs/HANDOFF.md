# Handoff

Current state only. Older notes: archive/HANDOFF-history.md.

## Owner's rules (read first, follow every session)
- Do not run tests. Just edit the files and hand them over.
- Short replies, with Windows PowerShell 5.1 commands.
- Give a ZIP of only new or edited files, in the same folders, with a new name.
- SQL goes in packages/db/supabase/.
- End every delivery with the next session prompt, ready to paste.

## fusio-live-fixes-6 (2 January 2027)
Muse tested fixes-5: 7 pass, 4 fail, 5 blocked. Only 1058px could be verified.
- Passed: UI-02, UI-03, UI-06, Settings for CR, BR and AG, A11Y-01 (tested surfaces only). UI-05 passed on desktop; phone blocked.
- UI-01 fixed: Creator button was undone by the PR screen; account menu switch was squashed.
- UI-04 fixed by data: run packages/db/supabase/fix-barter-rupee.sql. Paise format not seen.
- BR-02, AD-03: no logo or proof uploaded yet (owner).
- Blocked: 1440, 1280, phone, 320, 200% zoom, large text, screen reader, tap targets.
- Not changed: "Loading..." waits, Google one-tap, brand and agency seeing creator-style Home (needs steps to reproduce).
- Muse's wording for the business apply note and Settings differs from the code; confirm with a screenshot.
Type-check and lint passed. Tests not run, nothing viewed.

## fusio-live-fixes-5 (2 January 2027)
The Vercel web build of fixes-4 failed type-check (settings page: account type clash). Fixed. Type-check, lint and the web build passed in Claude's container. Tests were not run and nothing was viewed. Muse tests after this deploys.

## fusio-live-fixes-4 (2 January 2027)
fixes-3 is live. Muse confirmed all three checks: the campaign form says "Not saved. Fix the fields marked in red, then save again.", the header does not overlap at 1058px, and a shortlist add shows "Creator added."

Changed, not built, type-checked, linted, viewed or tested:
- Search: where the Creator/PR switch shows (1024 to 1359 wide) the search box becomes the search button, so the placeholder is no longer cut off.
- Form errors name the field, e.g. Pick a date for "Apply by". The date button gets the red border and is linked to the message for screen readers.
- Dates read "9 Jan 2027" and money "₹3,000 to ₹5,000" everywhere (apps/web/lib/format.ts).
- A business account (business membership, no creator profile) no longer gets the apply sheet.
- e2e/preview.spec.mjs expects the new money range.

Still open: AD-03 and BR-02 (retest after the owner uploads logo and proof for brand and agency); phone width, 200% zoom and screen reader untested. The owner mentioned phone and desktop screenshots but none were attached.

## fusio-live-fixes-3 (2 January 2027)
origin/main already holds fixes-2. PR-04 passed. Fixed, not run: silent Save (BR-07), shortlist success message, PR mode header overlap (check by eye at 1024 to 1280 wide).
Open: BR-02 and AD-03 need logo and proof uploaded. Muse quoted some screen text that is not in the repo; check that the Vercel web deployment shows the latest commit.

## Retest (2 January 2027, run by Muse, fusio-live-fixes-1 live)
17 pass, 4 fail, 4 blocked. Admin login, agency menu and brand rating passed.
Fixed in fusio-live-fixes-2, not run: View proof after approval, assign default, stale status message, shortlist error text.
Not bugs or unconfirmed: BR-02 (logo and proof not uploaded). PR-04 (test likely used the wrong handle). BR-07 (form and API both refuse it in code; quoted messages are not in the repo; needs a screenshot).
Open UI notes: "Choose one." does not name the field; PR badge overlaps logo at 1058px; mixed date and money formats; apply sheet opens for a business account; phone, zoom and screen reader untested.

## First live test (2 January 2027, run by Muse)
Desktop signed-in: 36 pass, 5 fail, 10 blocked. Phone, screen reader and zoom were not tested. Visitor results predate the latest deploy.
Fixed, not run: admin login landing, PR shortlist add, business menu. Test data: run fix-test-businesses.sql, then sample-fill.sql.
Open: PR mode header overlap (needs a screenshot); old 31 December server errors in admin logs (need the log lines); admin campaign search for "Kovai" returned everything (not reproduced in code); TEST campaign assigned to "Fuse" (brand to close it); retest VI-01 to VI-07 and AG-01 to AG-06.

## Live testing (2 January 2027)
The owner says screens-19 to 21 are applied, sample-fill.sql is run and sample files are uploaded; upload results were not reported.
Next: re-run sample-fill.sql (date fix), run check-accounts.sql and get its output, then test with TEST-PLAN.md (the owner will have Muse run it) and fix reported failures.
The shared ZIP held .env.backup (real database and R2 values) and packages/db/fusio-current.zip. Keep both out of shared ZIPs.

## Data: sample-fill.sql (2 January 2027)
Fills blank creator and business fields on the test accounts. Not run or tested. Upload by hand in the app: creator photo, business logo and proof, campaign covers (files go to R2, not SQL). Instagram verification is left for the admin.

## Data: sample-seed.sql (2 January 2027)
Run dummy-remove.sql, then sample-seed.sql, in the Supabase SQL Editor. Not run or tested. Roles: joinfusio admin, heslibk creator, kabsonkabilesh brand, kabeleshwas agency (optional). Dummy badge stays on these campaigns.

## Latest: fusio-screens-19 (2 January 2027, all of screens-14 to 18 in one)
Phone home: shorter hero, tighter cards, one business button to #join, barter item on compact cards. City wording updated in docs. Not built, viewed or tested. Check by eye: home at 320 and 412 wide; the new button scrolls to the panel; tests that look for "I'm a brand" on the lower card may fail.
Open: dummy campaigns are still shown to visitors (database change, needs the owner's yes).

## Earlier: fusio-screens-17 (2 January 2027)
Fusio is not only Coimbatore: home hero and CLAUDE.md updated. Roadmap, vision and start prompt still describe a Coimbatore-first rollout. Not built, viewed or tested.

## Earlier: fusio-screens-16 (2 January 2027)
Visitors get no bottom bar (owner's choice); the one added in screens-15 is removed. Google button CSS fix kept: a guess, not reproduced. Not built, viewed or tested.

## Earlier: fusio-screens-14, expanding pill bar (2 January 2027)
Owner picked style 2. Not built, viewed or tested. Check by eye at 320 and 390 wide: each role, every tab open (longest: Applicants, Approvals, Discover); badges; business New; large text.
Still open: owner said the bar was missing on phone; not reproduced. It is hidden when signed out, on pushed screens, at 1024 px and wider, and while scrolling down. Needs a screenshot if it is missing on signed-in Home.

## Earlier delivery: fusio-screens-11 (includes screens-2 to 10)
Selected role rows all darken on hover. Not built or viewed.

## In fusio-screens-10
Selected role rows hover alike. Not built or viewed.

## In fusio-screens-9
Hover and selected states on the home role panel; header Join Fusio points to it on the home page. Not built or viewed. Check by eye: hover each row, selected and not; Join Fusio on a phone after scrolling.

## In fusio-screens-8
Google sign-in sits in the home page role panel. Not built or viewed. Check by eye: pick each role, the Google button is full width, a new account lands on that role's setup.

## In fusio-screens-7
Role choices replace the map on the visitor home. Not built or viewed. Check by eye: hero on desktop and phone; each role opens the sign-in card with that role.

## In fusio-screens-6
The sign-in card asks the role before showing Google. Not built or viewed. Check by eye: Google appears after picking a role, at full width; it is already there after "I'm a brand".

## In fusio-screens-5
Log-in and sign-up are one card while Google is the only sign-in. Not built or viewed. Check by eye: /login and /signup show the Google button; "I'm a brand" leads to business setup with a new account.

## In fusio-screens-4
Visitor home and log-in rebuilt as the owner approved (docs/03 section 9). Not built or viewed. Check by eye: home on phone and desktop; log-in shows the Google button; moving between log-in and sign-up.
Known: an older account with both creator and business profiles now lands on the business side from log-in unless the address has ?as=creator.

## In fusio-screens-3
Sign-in and sign-up: panel and card equal height and centred on desktop; payment line reworded. Check by eye: /signup and /login at desktop width, including a short window.

## In fusio-screens-2
Campaign card names on one line; visitors no longer call /api/me/saved. Not built, type-checked, linted, viewed or tested. Check by eye: a long business name on Discover at phone and desktop width; visitor home in the browser network tab shows no /api/me/saved; a signed-in creator still sees filled bookmarks.

## Redesign in progress (2 January 2027)
Design rules: 03-ui-ux-design.md and 04-ui-kit-design-system.md.

Done: tokens, primitives, app frame, visitor home, campaign card, My campaigns, Saved, Deliverables, Notifications, business Home and Campaigns, creator Home, Discover, campaign detail and apply, circles, campaign rooms (creator and agency), profile preview, creator card, Work Passport, profile edit form and account (checklist layout kept; onboarding shares it), creator PR consents, business campaign form, applicants, deliverables, finance, growth, team, profile, notifications and creator profile view, PR mode, invited PR sheet list and sheet, admin PR request queue.

Not rebuilt yet (old layout, restyled to work in the new frame):
- None. Admin, terms, privacy and /brand were rebuilt on 2 January 2027 (not built or viewed). Check by eye: admin tabs, stats, lists table, options forms, terms, privacy, brand.

Sign-in, sign-up, password, welcome and invite screens are rebuilt (2 January 2027): not built or viewed. Onboarding already uses the rebuilt profile form. Check by eye: signup on a short desktop screen, Google button position, password eye button.

How to rebuild a screen: use `.page`, the primitives in @fusio/ui and layout-only CSS (see features/work and features/business). Old screen CSS targets `.app` (the frame); delete a screen's old CSS once nothing else imports it.

Earlier delivery (2 January 2027, fusio-screens-1): fixes from the owner's creator screenshots (see CHANGELOG). Before it, the owner reported unit and browser tests passing.

Done for it: build, type-check and lint passed. Home, Discover, campaign page, Share and Apply sheets, menu, profile edit and invoice were viewed at 1536, 412 and (some) 320 wide with local sample data, not live data. An automated accessibility check (axe) of those screens found no violations. Unit and browser tests were not run.

Owner to check by eye on `pnpm web:live`:
- The header while scrolling, and the Apply sheet scrollbar, in your own Chrome.
- The signed-in menu (local sample login shows a different one): Profile should appear once.
- The Dummy badge on a seeded campaign page and its Apply sheet.
- Invoice "Print or save as PDF": no date or web address around the page.

Not looked at in this delivery: business, admin, PR, circles, sign-in and onboarding screens. A screen reader has not been tried.

When the last screen uses `.page`, delete any fallback rules left in packages/ui/src/base.css. No CSS file is unused; unused rules inside files are not pruned.

## Older untested items (31 December 2026)
- Sign-up and log-in with Google on; check whether anyone registered by email while that form was showing.
- Open: Play Store checklist in 20-play-store-twa.md; Instagram privacy text needs the lawyer check.

## State (31 December 2026)
- Live on Vercel: API https://fusio-two.vercel.app, web https://fusio-web.vercel.app. Every push to main deploys both.
- Built: marketplace, community, legacy agency-invited PR sheet, circles, Work Passport, media kit, invoices.
- Backend only (1 Jan 2027, no web UI yet): approved-PR role for creators on the same login (request + admin approve/reject), circle-only PR campaigns (never public/Discover), PR shortlists to agencies/outside WhatsApp with consent-gated payment details. Its migration (`packages/db/supabase/0051.sql`) is run. Legacy `pr_assignments`/`pr_rows` invites keep working.
- SQL is in packages/db/supabase/, latest 0051.sql. The owner confirmed on 2 January 2027 that 0048 to 0051 are run on the database. The owner replied "done" after being asked to run 0045 and 0046; no output was seen.


## Not built
Payments, store mobile app, AI matching, advanced analytics. The official Instagram connection is built but not switched on or tested. Email notifications and local backup restore checks were skipped by the owner's choice.

## Open before real users
- Lawyer check of privacy, terms and the media kit.
- Accountant check of the invoice layout.
- Vercel Pro and Supabase Pro (paid, owner decides).
- A trial with a few creators and local businesses.

## Known gaps
- The PR menu link and the account menu show only with Supabase sign-in, so browser tests do not cover them.
- A creator's data download does not include shortlist rows written about them.
- "Paid on time" on the passport measures the brand's marked payment, not the creator's delivery.
- Browser tests match the rebuilt screens' wording and controls where found (2 January 2027, not run). Run them to confirm.

## How to work
- The owner's rules at the top come first. The owner runs the tests, so say what is untested.
- Update CHANGELOG.md and this file with each delivery.
- SQL runs before pushing: npx supabase@latest db query --remote -f packages\db\supabase\<file>.sql
- Plain hyphens in code. Give undo commands separately.
- Ask before any new service or cost. Never ask for passwords, keys or connection strings.
- Owner's laptop: proxy 127.0.0.1:3128, folder C:\Users\bxe1cob\Desktop\fusio. It cannot reach the database directly.

## Batch 2 - Connect Instagram (not run)
- Built to Meta's Unified Login. Not tested against Meta; off until the five settings exist. See docs/19-instagram.md.
- Run packages/db/supabase/0047.sql before pushing.
- Owner said "done" for Batch 1; no test output was seen.
- Decided: no left sidebar for creators; the top header stays. Privacy text for Instagram needs the lawyer check.

## Next session
"Continue Fusio from the attached ZIP. Read CLAUDE.md and docs/HANDOFF.md, and follow the owner's rules at the top of the handoff. fusio-live-fixes-6 is deployed and fix-barter-rupee.sql is run. Retest of UI-01, UI-04, BR-02, AD-03 and my phone, zoom and screen reader checks: [paste/attach]. Fix the failures, including accessibility, update the handoff and test plan, and end with the next session prompt."
