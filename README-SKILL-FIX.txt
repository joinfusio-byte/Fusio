Fusio skill fix complete: frontend-design audit P0-P2 + home spacing. No SQL. Dummy kept.
PowerShell one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-skill-fix-complete.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:scripts
Remove-Item README-SKILL-FIX.txt
git add -A
git commit -m "Frontend design skill fix and home spacing"
git push
Verify 100% desktop + 390 mobile: visitor hero map+Join, no eyebrows/faces/subscribe, header does not move on Log in/Get started, role homes spacing.
