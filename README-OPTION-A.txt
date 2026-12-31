Fusio Option A Glass Grid header — cumulative patch, no SQL. Dummy kept.
Apply on top of fusio-header-pr-complete + header-spacing-fix (files replace those versions).

PowerShell, one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-option-a-header.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-OPTION-A.txt
git add -A
git commit -m "Option A Glass Grid header"
git push

Verify live: guest/creator/brand/agency/PR/admin header top, nav x fixed, search scoped,
ghost Log in + one dark CTA, Creator|PR toggle, bell+avatar, mobile 60px + bottom nav,
How it works gone everywhere.
