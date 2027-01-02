# Handoff

Current state only. Older notes: archive/HANDOFF-history.md.

## Owner's rules (read first, follow every session)
- Do not run tests. Just edit the files and hand them over.
- Short replies, with Windows PowerShell 5.1 commands.
- Give a ZIP of only new or edited files, in the same folders, with a new name.
- SQL goes in packages/db/supabase/.
- End every delivery with the next session prompt, ready to paste.

## Waiting for the owner: visitor home mock-up
https://claude.ai/artifact/GX4shzpeSGwLq2dHVQ1Bwt (phone and desktop). Do not change home code until approved.
Proposed: headline, one line, Browse campaigns and Join Fusio; no map on phone, 300px map on desktop; 3 compact campaigns (business, city, pay, title, work, last date; Dummy badge on seeded ones; no Save for visitors); brands and agencies block; questions and answers; Circles only in the desktop header and footer. Drops the trust row, the three role rows and the city and topic links.

## Latest delivery: fusio-screens-3 (includes screens-2)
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
"Continue Fusio from the attached ZIP. Read CLAUDE.md and docs/HANDOFF.md, and follow the owner's rules at the top of the handoff. fusio-screens-3 is applied. The visitor home mock-up is [approved / approved with these changes: ...]. Build it in apps/web/features/public/home.tsx and home.css, update docs/03 section 9, section 1 'Moments' if the phone map goes, and affected browser tests, check accessibility, update the handoff, and end with the next session prompt."
