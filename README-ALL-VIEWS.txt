Fusio all views complete cumulative ZIP. Dummy kept. No invented stats/testimonials.
IMPORTANT SQL BEFORE PUSH if not already deployed: run packages/db/supabase/0051.sql in Supabase SQL editor first.
PowerShell one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-all-views-complete.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
Remove-Item apps\web\components\ui\magic.tsx -ErrorAction SilentlyContinue
Remove-Item apps\web\components\ui\radio-group.tsx -ErrorAction SilentlyContinue
Remove-Item apps\web\app\(app)\p8\yours.tsx -ErrorAction SilentlyContinue
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:scripts
Remove-Item README-ALL-VIEWS.txt
git add -A
git commit -m "Homepage and all views complete"
git push
Verify live desktop+mobile homepage, creator, discover, circles, brand, agency, PR toggle/circle-only/consent, admin queues. Hard refresh Ctrl+Shift+R.
