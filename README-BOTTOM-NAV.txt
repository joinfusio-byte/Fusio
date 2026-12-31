Fusio bottom nav notch — patch (2 changed files, no SQL)

What changed
- Mobile/tablet bottom bar is now a white bar whose top edge curves down
  into a centre notch (like the reference screenshot), in Fusio theme:
  plum/lilac raised circular centre disc with a white map-pin icon.
- Two labelled tabs either side of the centre, same tabs as before for
  every role. Active tab: lilac pill behind the icon + plum bold label.
- Centre action word per role: guest Join, creator Find, brand/agency New,
  PR Post, admin Review. Tapping it opens the same role action sheet as
  the old centre + button.
- Safe-area insets respected on bottom/left/right. Fixed geometry, no
  layout shift or shake. Desktop unchanged (bar stays hidden >=1024px;
  tablet keeps the centred floating bar, now with the notch).

Deploy (PowerShell, one by one)
Expand-Archive -Path "$HOME\Downloads\fusio-bottom-nav-notch.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm test:scripts
Remove-Item README-BOTTOM-NAV.txt
git add -A
git commit -m "Bottom nav curved notch with raised centre action"
git push

Check after deploy: phone width (390 and 360) guest + creator + agency +
PR + admin bottom bar, centre tap opens the action sheet, active tab
highlight, desktop 1440 header/rail unchanged, hard refresh if cached.
