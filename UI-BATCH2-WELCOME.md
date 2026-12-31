# Fusio UI Batch 2 — Welcome screen A x C (2026-12-31)

Cumulative: includes Batch 1 Dusty Lilac palette. Apply this ZIP alone.
UI only. No backend, database, API, or routing changes. All links and
redirect logic on the welcome screen are unchanged.

## Welcome screen now
- Headline: "Quick connections. Real collaborations."
- City-map visual with Cafe / Salon / Boutique pins and a "you" marker
  (decorative, aria-hidden; no invented prices)
- Creator as one plum hero card; Brand and Agency as two smaller cards
- Phosphor icons only, Dusty Lilac tokens only

## Files changed (7)
Batch 1: packages/ui/src/tokens.css, base.css, shell.tsx,
apps/web/app/layout.tsx, apps/web/lib/mark.ts
Batch 2: apps/web/app/(app)/(auth)/welcome/page.tsx,
apps/web/features/auth/auth.css

## Apply (PowerShell, from repo root)
tar -xf "$HOME\Downloads\fusio-ui-batch1-2-welcome-desktop-20261231.zip"
pnpm --filter web build

## Check after deploy
Sign in with a new account to land on /welcome, mobile + desktop.
Next: login screen (Google button theme, password field) + bottom nav.

Desktop (>=1024px): two columns, headline+map left, role cards right, card widens to 1040px.
