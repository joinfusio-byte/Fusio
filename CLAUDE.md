# Fusio — Claude Code Project Instructions

Fusio is a production hyperlocal influencer-marketing marketplace plus creator community, launching first in Coimbatore, India. Strategy: marketplace first, community as retention.

## Read before changing anything

- `START-HERE-CLAUDE-PROMPT.md`
- All files in `docs/`, especially the PRD, UI/UX, UI kit, architecture, data model/API, roadmap, decisions and acceptance criteria
- `ui-kit/fusio-ui-kit.html` as the visual design-system reference
- Existing code, tests, migrations and git status

If documentation, UI kit and code disagree, surface the conflict and update all affected sources in the same change after the correct decision is established.

## Documentation maintenance is mandatory

Markdown docs are the living source of truth. Every meaningful code change must update affected docs, `CHANGELOG.md`, decision log, README/setup instructions, `.env.example` and backlog/acceptance status in the same change. Never mark mocked/stubbed work as complete. Record decisions with date, context, alternatives and consequences. Recheck volatile provider/pricing/model facts before relying on them.

## Architecture guardrails

- TypeScript monorepo: pnpm workspaces + Turborepo
- `apps/web`: Next.js App Router PWA
- `apps/api`: NestJS modular monolith
- `apps/worker`: only when a real background job exists
- `packages/ui`: design system; `packages/db`: Drizzle/PostgreSQL; `packages/types`: shared Zod contracts; `packages/config`: shared config
- PostgreSQL/Supabase initially; Cloudflare R2 behind a storage adapter
- No microservices, native app, Instagram scraping, real payments/escrow or paid resources without explicit approval
- API-enforced authentication, roles, organisation membership and ownership; RLS as defence in depth
- Secrets server-only and never committed/logged; validate environment at startup
- Cursor pagination, database constraints/indexes, idempotency, audit logs, rate limits and PII-redacted structured logs

## Design-system guardrails

- Rebuild the supplied UI Kit v1.1 as typed reusable React components in `packages/ui`; expose `/ui-kit` in development.
- Semantic tokens only; no one-off colours/spacing/radius/shadows or duplicate components.
- Desktop/tablet/mobile and light/dark for every major screen.
- WCAG AA, 44px touch targets, keyboard/focus support, status text beyond colour, reduced-motion support.
- Missing element? Add it to the UI kit, showcase/test/document it, then use it.
- Do not add Dropbar, dotted Leader or Parallax unless an approved screen needs them.

## Workflow

- Work one approved phase at a time; stop at phase gates in `docs/08-development-roadmap.md` and the start prompt.
- Ask before destructive actions, production changes, deployments, spending, credential changes, external messages or scope expansion.
- Keep business logic in domain services and shared contracts; strict TypeScript.
- Implement loading/empty/error/offline/permission states.
- Test domain rules, authorization, invalid status transitions and critical Playwright journeys.
- Run lint, typecheck, tests and production build; report exact results and screenshots/routes for UI work.
- A feature is done only when acceptance criteria, tests, responsive/theme checks and documentation updates are complete, with mocks/limitations stated plainly.

Accounts and hosting services: see docs/13-services-and-accounts.md. Never store secrets in the repo.

## Design (30 December 2026)
The owner replaced the UI Kit v1.1 look. apps/web/app/(app)/kit.css and packages/ui/src/tokens.css are now the design source.
