# Fusio UI Batch 20 — Login screen (2026-12-31)
Cumulative Batches 1-20. UI only, auth logic untouched.
- Role pill + Welcome back + role lede
- Google official button as pill with shadow (own theme)
- Email/password icon fields, eye toggle, lilac focus ring
- Mobile full-height, logo in flow, Create account bottom
- Desktop brand side with map + login card
Apply files keeping folder structure, then: pnpm --filter web build
Cross-verify: /login?as=creator mobile + desktop screenshots.
