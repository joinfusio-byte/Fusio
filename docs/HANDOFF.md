# Handoff

Current state only. Older notes: archive/HANDOFF-history.md.

## State (31 December 2026)
- Live on Vercel: API https://fusio-two.vercel.app, web https://fusio-web.vercel.app. Every push to main deploys both.
- Built: marketplace, community, PR shortlist, circles, Work Passport, media kit, invoices.
- SQL is in packages/db/supabase/, latest 0047.sql. The owner replied "done" after being asked to run 0045 and 0046; no output was seen.
- Unslop polish pass: CSS, copy and one Instagram fix. Not run; check light, dark and phone by eye. No SQL.
- The 30 December e2e run (142 passed, 26 failed) has no later full result.
- Unslop redesign on top: not run. Check every main screen at phone and desktop width, light and dark, for wrapping and overflow.
- Redesign v4: only a static preview of Home and Profile was viewed. Not built or run.
- New layout still needed: campaign detail, My campaigns, Saved, sign-in, landing and agency screens (they get the new theme only).

- ui-kit/fusio-ui-kit.html colours and sizes were updated by script; not viewed.
- Last reported full pass was before Circles. pnpm build passed with Circles. No results for Batch 3, the readiness pass or this tidy.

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

## How to work
- Edit files; the owner runs the tests. Say what is untested.
- Deliver a ZIP of only new or edited files. Update CHANGELOG.md and this file.
- SQL goes in packages/db/supabase/ and runs before pushing: npx supabase@latest db query --remote -f packages\db\supabase\<file>.sql
- Plain hyphens in code. Short replies, PowerShell 5.1 commands, separate undo commands.
- Ask before any new service or cost. Never ask for passwords, keys or connection strings.
- Owner's laptop: proxy 127.0.0.1:3128, folder C:\Users\bxe1cob\Desktop\fusio. It cannot reach the database directly.

## Batch 2 - Connect Instagram (not run)
- Built to Meta's Unified Login. Not tested against Meta; off until the five settings exist. See docs/19-instagram.md.
- Run packages/db/supabase/0047.sql before pushing.
- Owner said "done" for Batch 1; no test output was seen.
- Decided: no left sidebar for creators; the top header stays. Privacy text for Instagram needs the lawyer check.

## Next session
"Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. My build and e2e results: [paste]. Fix only the failures, without weakening rules or skipping tests. Creators get no left sidebar. Do not run tests yourself."
