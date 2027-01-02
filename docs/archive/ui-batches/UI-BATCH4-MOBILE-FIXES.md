# Fusio UI Batch 4 — Mobile fixes from screenshots (2026-12-31)

Cumulative: Batches 1-4. Apply this ZIP alone (or copy files manually).
UI only.

## Fixes
- Mobile side space reduced (page padding 12px, hero card 16px)
- Brand/Agency stay side by side on mobile, compact height,
  icon + title on one row
- Continue CTA is blush with ink text, no longer same colour
  as the plum Creator card
- How it works is a compact vertical dotted pipeline, 1-2-3
  beside each heading

## Note on tar
If tar -xf does not extract, copy the files manually keeping the
folder structure, then build:
pnpm --filter web build

## Cross-verify
Screenshot / on mobile + desktop, compare with chat visual.
