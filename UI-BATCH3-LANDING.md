# Fusio UI Batch 3 — Landing page matches the visual (2026-12-31)

Cumulative: Batch 1 palette + Batch 2 welcome + Batch 3 landing.
Apply this ZIP alone. UI only, no backend/API/routing changes.

## Landing (/) now matches the approved visual
- Headline "Quick connections. Real collaborations."
- City map with Cafe / Salon / Boutique pins (decorative, no fake prices)
- Creator plum hero card, Brand + Agency cards, Continue CTA
- Desktop two columns; mobile stacked
- Empty campaigns is a compact note, not a dead empty column
- Live campaigns, when present, show under the hero

## Cross-verify checklist (every batch from now)
1. Visual shown in chat = screen built in code (same headline, layout, colours)
2. Build passes: pnpm --filter web build
3. Screenshot the real page mobile + desktop and compare with the visual
4. Report differences honestly before calling it done

## Apply (PowerShell, from repo root)
tar -xf "$HOME\Downloads\fusio-ui-batch1-3-landing-20261231.zip"
pnpm --filter web build
