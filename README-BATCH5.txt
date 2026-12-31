Fusio Batch 5: circles roles approval
No SQL / no migration needed. Proof fields already exist from Batch 1.
Proof upload uses the same private R2 bucket as photos, so R2 settings must be present in production (same as logo/photo uploads). If R2 is off, the profile page says proof upload is not available yet.

Deploy in PowerShell 5.1, one command at a time (no &&):
Expand-Archive -Path "$HOME\Downloads\fusio-batch5.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-BATCH5.txt
git add -A
git commit -m "Batch 5: circles roles approval"
git push

Verify: CI green; live business pages show approval banner when pending/rejected; agency profile has Business proof upload; admin Checks shows View proof when uploaded; pending organisation can browse circles but cannot join/post; PR account cannot open circles.
