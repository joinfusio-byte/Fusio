Fusio header full-width fix (on top of Option A header). No SQL. Dummy kept.

Root cause: legacy .shell{max-width:1440px;margin:0 auto} in packages/ui
components.css capped the whole shell, so the sticky glass bar was inset
left/right on wide screens. Hero also repeated the F logo + Fusio text.

Fix: shell width:100%/max-width:none/margin:0; bar edge-to-edge glass
border-bottom; inner grid 1200 guest / 1280 signed-in aligned with main
content (main outer 1248/1328 = column + 24px padding each side);
duplicate hero logo removed.

PowerShell, one by one:
Expand-Archive -Path "$HOME\Downloads\fusio-header-fullwidth-fix.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-HEADER-FULLWIDTH.txt
git add -A
git commit -m "Header full width, remove duplicate hero logo"
git push

Verify localhost/live at 100%: white glass bar touches left+right edges,
logo aligns hero left edge, Get started aligns panel right edge, no
duplicate F/Fusio above hero. Hard refresh Ctrl+Shift+R if cached.
