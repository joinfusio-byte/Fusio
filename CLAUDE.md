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

## Design rules (31 December 2026, replace the old UI-kit rules)

- Follow `.claude/skills/unslop/SKILL.md`. Where it and older docs or `ui-kit/` disagree, unslop wins.

- The current look is `apps/web/app/(app)/ds.css` (owner, 31 December 2026); it wins over older colour and shape rules.

- Exception (owner, 31 December 2026): pastel cards, light and bold headlines and the floating pill bar stay. Base new components on shadcn/ui; Magic UI for at most 2 or 3 effects; record licences in THIRD_PARTY_NOTICES.md.

- Structure, components and copy may be changed or removed when that makes a screen clearer.
- Grey neutrals, one accent (cobalt), lime only as the next-step and highlight signature.
- Weights 400 to 600, sentence case, 4px spacing, no eyebrow labels, greetings, gradients or glows.
- Keep light and dark, phone to desktop, WCAG AA, 44px touch targets, visible focus and reduced motion.

## Workflow

- Work one approved phase at a time; stop at phase gates in `docs/08-development-roadmap.md` and the start prompt.
- Ask before destructive actions, production changes, deployments, spending, credential changes, external messages or scope expansion.
- Keep business logic in domain services and shared contracts; strict TypeScript.
- Implement loading/empty/error/offline/permission states.
- Test domain rules, authorization, invalid status transitions and critical Playwright journeys.
- Run lint, typecheck, tests and production build; report exact results and screenshots/routes for UI work.
- A feature is done only when acceptance criteria, tests, responsive/theme checks and documentation updates are complete, with mocks/limitations stated plainly.

Accounts and hosting services: see docs/13-services-and-accounts.md. Never store secrets in the repo.
