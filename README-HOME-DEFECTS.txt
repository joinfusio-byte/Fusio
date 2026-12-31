Fusio home defects fix — no SQL. Dummy kept.
Includes: guest/creator/brand/agency/PR/admin home fixes, same header on Log in/Get started (content below only changes), anti-shakiness reserved geometry, cascade animation reduced-motion safe.

PowerShell one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-home-defects-fix.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:scripts
Remove-Item README-HOME-DEFECTS.txt
git add -A
git commit -m "Fix home defects, auth header, cascade animation"
git push

Verify: 100% guest hero, Log in/Get started header does not move, agency/admin one nav hierarchy, PR chip, mobile bottom nav.
