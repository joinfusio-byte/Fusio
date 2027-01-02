# Fusio — Claude Code Project Instructions

Fusio is a production hyperlocal influencer-marketing marketplace plus creator community, serving several cities in India, not only Coimbatore. Strategy: marketplace first, community as retention.

## Read before changing anything

- `START-HERE-CLAUDE-PROMPT.md`
- All files in `docs/`, especially the PRD, UI/UX, UI kit, architecture, data model/API, roadmap, decisions and acceptance criteria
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

## Design rules (2 January 2027 redesign; replaces every older colour, type, shape and navigation rule)

Full rules: `docs/03-ui-ux-design.md` (direction and standards) and `docs/04-ui-kit-design-system.md` (component contract). Summary:

- Direction "Fable, in lilac": calm, confident, warm. Dusty Lilac palette (plum ink, lilac ground, wash, blush = brand only, sage = verified/paid only, tan = warning/dummy only, violet = links/focus). Colours live only in `packages/ui/src/tokens.css`. Light theme only, WCAG 2.2 AA.
- Borderless white cards with 24 radius on lilac ground, pill buttons, 16 radius fields and icon tiles, big tight Plus Jakarta Sans display type with mixed weight, Inter body, colour blocks instead of colour sprinkles, one primary action per screen, shadows only on floating things.
- Phone feels like a native app: large titles, inset list groups, bottom sheets, sticky action bars on pushed screens, safe areas, 48px targets. Signed-in roles get a floating five-tab bar where only the open tab shows its label (creator Home, Circles, Discover, Work, Me; PR mode swaps Circles for PR; brand/agency Home, Campaigns, New, Applicants, More; admin Home, Approvals, Users, Reports, More). Visitors get no tab bar and can browse campaigns and circles.
- Desktop: visitors and creators use a top header, brand/agency/admin use a grouped sidebar.
- The 8-step thread (`<Thread at={n} />`) is the only signature detail. Dummy data always shows `<DummyBadge />`.
- Plus Jakarta Sans and Inter; Phosphor icons; Radix/shadcn primitives. Screens build from `@fusio/ui` primitives and the global classes; no screen-level colours, radii, shadows, buttons or fields.

## Workflow

- Work one approved phase at a time; stop at phase gates in `docs/08-development-roadmap.md` and the start prompt.
- Ask before destructive actions, production changes, deployments, spending, credential changes, external messages or scope expansion.
- Keep business logic in domain services and shared contracts; strict TypeScript.
- Implement loading/empty/error/offline/permission states.
- Test domain rules, authorization, invalid status transitions and critical Playwright journeys.
- Run lint, typecheck, tests and production build; report exact results and screenshots/routes for UI work.
- A feature is done only when acceptance criteria, tests, responsive/theme checks and documentation updates are complete, with mocks/limitations stated plainly.

Accounts and hosting services: see docs/13-services-and-accounts.md. Never store secrets in the repo.
