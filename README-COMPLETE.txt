FUSIO COMPLETE DEPLOY - scenario fixes + P1 UI standardisation. NO SQL.
PowerShell one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-complete-deploy.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-COMPLETE.txt
git add -A
git commit -m "Complete deploy: scenario fixes and UI standardisation"
git push
Then verify CI green, Discover Save enabled, stepper label, Finance/Growth titles live. Sleep.
