# Handoff

Current state only. Older notes: archive/HANDOFF-history.md.

## Icon sizes and tiles (31 December 2026, not built or tested)
- Test: build, then check tiles, field and nav icons, and text on pastel cards, on phone and desktop.
- No build output or screenshots were received, so build errors are not checked.
- Left: pale field borders (--border-strong is 2.1:1 on white; needs a palette decision); privacy text still says "theme choice" (copy was out of scope).

## UI reset (31 December 2026)
- Batches 0 to 5c-7 are applied; the owner reports that the checks pass. Removed /ui-kit, the sample campaign data and the ui-kit/ folder; icons are Phosphor. No SQL or API change.
- Open (owner will check later): Play Store checklist in 20-play-store-twa.md.

## Colour lock (not built or tested)
- Palette locked in tokens.css, dark theme removed. Open: Phosphor sizes, tile rotation, privacy text still says "theme choice".

## UI reset 6c (untested)
- Centred the desktop sign-in screens. The owner's screenshot shows `pnpm web:live` working with Google sign-in offered.

## UI reset 6b (untested)
- Owner wants local and production on one database: use `pnpm web:live`. Browser tests keep separate test data.
- The live login screen seen on 31 December was older than the code here: check the latest push deployed.

## UI reset 6 (untested)
- Desktop creator and visitor pages use the landing-style top header. Waiting for the owner: check results, and whether business and admin change too.

## State (31 December 2026)
- Live on Vercel: API https://fusio-two.vercel.app, web https://fusio-web.vercel.app. Every push to main deploys both.
- Built: marketplace, community, PR shortlist, circles, Work Passport, media kit, invoices.
- SQL is in packages/db/supabase/, latest 0047.sql. The owner replied "done" after being asked to run 0045 and 0046; no output was seen.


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
"Continue Fusio from the attached ZIP. Read CLAUDE.md, docs/HANDOFF.md and CHANGELOG.md. My build output and screenshots are below. Fix only build errors and off-palette or low-contrast spots, without changing layout, logic, routes or copy. Do not run tests."
