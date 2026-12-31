# Fusio UI Batch 1 — Dusty Lilac palette (2026-12-31)

UI only. No backend, database, or API changes.

## Locked palette
- Background #F6F3F8 · Surface #FFFFFF · Surface-2 #EFEAF3
- Header/hero dusty lilac #E3DCEC · Blush accent #F0DED2
- Primary/buttons deep plum-ink #3D3548 · Text #2B2633 · Muted #6F6879
- Pastel tiles: blue #DCE4EF · tan #E7D9BE · sage #DDE3D2
- Light only: dark theme removed.

## Files changed (5)
- packages/ui/src/tokens.css — every colour now Dusty Lilac; dark block deleted
- packages/ui/src/base.css — softer input borders, gentle card shadow, hero band rounded bottom only
- packages/ui/src/shell.tsx — theme helpers force light; toggle renders nothing
- apps/web/app/layout.tsx — theme colour + no dark-mode script
- apps/web/lib/mark.ts — logo mark recoloured to plum-ink/dusty lilac

## Apply (PowerShell, from repo root)
tar -xf "$HOME\Downloads\fusio-ui-batch1-dusty-lilac-20261231.zip"
pnpm --filter web build

## Check after deploy
Welcome, login, home, discover on mobile + desktop. Buttons should be deep plum-ink, headers dusty lilac, no bright violet or saturated peach anywhere. Dark mode should no longer appear.

## Next batch
Common screens rebuild: welcome/role choice, login/signup, onboarding, app shell + floating pill nav.
