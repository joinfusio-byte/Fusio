Fusio header spacing fix — apply on top of fusio-header-pr-complete. No SQL.

Exact standard (all roles: Creator, Brand, Agency, PR, Admin, Guest):
- Bar: 56px mobile (<1024), 64px desktop (>=1024), sticky glass, safe-area top
- Inline padding: 16px mobile, 24px desktop (1200px content column)
- Group gap: 12px mobile, 16px desktop
- Controls (logo, search, CTA, Log in, bell, avatar, toggle track): 44px mobile, 40px desktop
- Icons: 20px everywhere in header, bottom pill, rail, account menu
- Logo: 32px mark, 8px gap, 20px wordmark
- Role chip: 28px high, 0 10px padding, 11px text (hidden <=640px)
- Nav item: 40px high, 0 12px padding, 4px gap, 14px text, pill radius, soft active fill
- Search: 180px at 1024, 240px at 1280, 280px at 1440; icon button on mobile
- Toggle: 44/40 track, 4px padding, segment 34/30px, 12px text
- Badge: 18px, 11px text
- Bottom pill: 16px inset, 12px + safe-area bottom, 6px padding, 4px gap,
  tabs 52px high, centre + 52px raised -18px, labels 11px
- Rail (brand/agency/admin): 232px, 16px 12px padding, rows 40px, 0 12px, 12px gap/radius
- Small phones: PR/business logo mark only <=640, CTA shortens to + New <=640,
  guest Log in hidden <=560 — one line at 360px, no wrap/overflow
- Duplicates removed: premium.css header overrides, public.css scattered pb-nav,
  auth logo sizes. Header values live once in shell.css + one public.css block.

Deploy (PowerShell, one by one):
Expand-Archive -Path "$HOME\Downloads\fusio-header-spacing-fix.zip" -DestinationPath "C:\Users\bxe1cob\Desktop\fusio" -Force
cd C:\Users\bxe1cob\Desktop\fusio
git status
pnpm lint
pnpm typecheck
pnpm test
pnpm build
Remove-Item README-HEADER-SPACING.txt
git add -A
git commit -m "Header spacing standard"
git push

Verify live: header alignment creator/brand/agency/PR/guest, mobile 360px one line,
bottom pill, Discover search, no horizontal scroll.
