Fusio Batch 6: launch hardening (final batch)

No required SQL. Optional only: packages/db/supabase/launch-options.sql
adds missing launch cities/categories in Admin Options. Safe to run more
than once in the Supabase SQL editor. Skip it if Options already has them.

PowerShell 5.1, one command at a time (no &&):
Expand-Archive -Path "$HOME\Downloads\fusio-batch6.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-BATCH6.txt
git add -A
git commit -m "Batch 6: launch hardening"
git push

Verify: CI green, live Home/Discover/My campaigns/Circles clean,
error page has Go to Home, empty states show next action.
Read docs/launch-runbook.md before launch.
