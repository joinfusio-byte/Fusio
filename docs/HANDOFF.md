# Handoff

Current state only. Older notes: archive/HANDOFF-history.md.

## State (31 December 2026)
- Live on Vercel: API https://fusio-two.vercel.app, web https://fusio-web.vercel.app. Every push to main deploys both.
- Built: marketplace, community, PR shortlist, circles, Work Passport, media kit, invoices.
- SQL is in packages/db/supabase/, latest 0046.sql. The owner replied "done" after being asked to run 0045 and 0046; no output was seen.
- Last reported full pass was before Circles. pnpm build passed with Circles. No results for Batch 3, the readiness pass or this tidy.

## Not built
Payments, store mobile app, AI matching, advanced analytics, official Instagram connection. Email notifications and local backup restore checks were skipped by the owner's choice.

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

## Soft Pop second pass (not run)
- See CHANGELOG.md. No tests, typecheck, build or screenshots. New dark colours need pnpm e2e (a11y) and a look on phone and desktop.
- Open question for the owner: move signed-in creators on desktop from the top header to a left sidebar? The last request asks for a sidebar, an earlier choice kept the header. Agency and admin already have a sidebar.
- Next: Batch 2, Connect Instagram, after the owner checks Batch 1. Official Meta OAuth only; ask before adding any service or cost.

## Next session
"Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. My Batch 1 results: [paste]. Creator desktop sidebar: [yes/no]. Fix failures first, then do Batch 2 (Connect Instagram). Do not run tests yourself."
