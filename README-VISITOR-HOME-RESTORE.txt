Fusio visitor homepage restore
=============================
Restores previous visitor hero exactly: Quick connections. Real collaborations.
Same city. Real pay. Zero DM chase. Map Cafe/Salon/Boutique/Gym.
Trust Verified brands / Pay upfront clear / No platform fee.
Right Join Fusio: I'm a creator / Brand / Agency / Browse campaigns / Log in.
Keeps Option A full-width header, auth same-header content swap, cascade/no-shake,
and approved lower sections. Placeholder/competing-CTA hero removed. No SQL.

PowerShell, one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-visitor-home-restore.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-VISITOR-HOME-RESTORE.txt
git add -A
git commit -m "Restore previous visitor homepage hero"
git push

Verify visitor home at 100%, Log in/Get started header does not move.
