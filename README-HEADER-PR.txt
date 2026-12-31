Fusio header + PR complete cumulative. Dummy kept.
FIRST run packages/db/supabase/0051.sql in Supabase SQL editor BEFORE git push.
PowerShell one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-header-pr-complete.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
Remove-Item apps\web\components\ui\magic.tsx -ErrorAction SilentlyContinue
Remove-Item apps\web\components\ui\radio-group.tsx -ErrorAction SilentlyContinue
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:scripts
Remove-Item README-HEADER-PR.txt
git add -A
git commit -m "Header standard and PR creator mode"
git push
Verify CI/header/mobile/PR request approve toggle/circle-only not Discover/shortlist consent CSV WhatsApp.
