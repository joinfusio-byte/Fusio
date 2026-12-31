Fusio every-page UI fix (cumulative: includes skill-fix + home spacing)
No SQL. Dummy kept. Visitor hero kept.

Deploy (PowerShell, one by one):
Expand-Archive -Path "$HOME\Downloads\fusio-every-page-ui-fix.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:scripts
Remove-Item README-EVERY-PAGE-UI.txt
git add -A
git commit -m "Every page UI fix: buttons layout desktop standards"
git push

Then hard-refresh and check 100% desktop + mobile:
visitor /, creator /home /discover, brand/agency dashboard, PR mode, admin /admin,
login/get started (header must not move), any form + confirm dialog.
