# Development Roadmap

## 1. Development principle

Build in phases with approval gates. Do not ask an AI coding tool to build the entire marketplace in one uncontrolled pass.

Each phase must end with:

- Working software or a clearly reviewed design
- Lint/typecheck/test/build results where applicable
- Desktop/tablet/mobile verification
- Known limitations
- Decision list for the next phase

## 2. Phase 0: Plan and architecture

Deliverables:

- Repository inspection
- Monorepo/file structure
- Architecture diagram
- Database entities and relationships
- Authentication/permission model
- Creator, agency and admin route map
- UI-kit component inventory
- Implementation phases
- Risks and open decisions
- Exact development commands

Gate: approve the plan before scaffolding.

## 3. Phase 1: Foundation and UI kit

Deliverables:

- pnpm/Turborepo monorepo
- Next.js web shell
- NestJS API shell with health endpoint
- Shared configuration and environment validation
- Design tokens
- Complete UI-kit package
- `/ui-kit` showcase (Removed in UI reset 5c-5.)
- Responsive desktop/mobile shells
- Light/dark themes
- Loading, error and not-found states
- README and architecture notes
- CI for lint, typecheck, tests and build

Gate: approve UI consistency and foundation before database/auth work.

## 4. Phase 2: Database, auth and seed data

Deliverables:

- Drizzle PostgreSQL schema
- Migrations
- Supabase Auth integration
- Creator/agency/admin roles
- Agency memberships
- Row Level Security policies where applicable
- Audit-log table
- Seed creators, agencies and campaigns across several cities
- Authorization and database tests
- Local/hosted setup documentation

Gate: approve data model and permissions before product flows.

## 5. Phase 3: Core marketplace vertical slice

Deliverables:

- Creator onboarding/profile
- Campaign discovery/search/filters
- Campaign details
- Apply flow
- My Campaigns tracking
- Campaign community with report, block and removal
- Agency campaign creation with live preview
- Applicant list/shortlist/comparison/selection
- Notifications
- Deliverable submission/approval
- Payment-status tracking

Gate: test the complete creator and agency journeys with realistic seed data.

## 6. Phase 4: Trust, moderation and admin

Deliverables:

- Verification workflows
- Reports and moderation queue
- Reviews after completed campaigns
- Agency payment reputation
- Admin dashboard
- Audit-log views
- Anti-spam controls

## 7. Phase 5: Hardening, then private beta in several cities

First: security, backups and restore test, observability, accessibility, performance, staging.

Operational goals:

- Recruit 100–200 creators
- Onboard 10–15 agencies/local businesses
- Publish real paid campaigns
- Observe application and completion behaviour
- Interview creators and agencies
- Fix trust, communication and payment-status friction

Do not expand geographically until repeat campaigns and completions are visible.

## 8. Phase 6: Monetisation

Test in order:

1. Featured campaign listings
2. Agency subscription
3. Premium agency tools
4. Verified brand account
5. Collaboration fee

Payment processing, invoicing, GST/tax handling, refunds and escrow require separate product/legal/finance design.

## 9. Phase 7: Mobile app

Options:

- Trusted Web Activity wrapping the PWA
- Expo React Native app using the same API

Choose based on retention, notification needs, app-store expectations and development capacity.

## 10. Phase 8: Expansion and intelligence

Later capabilities:

- Chennai, Bengaluru, Kochi and additional cities
- AI-assisted creator matching
- Advanced campaign analytics
- Official social-platform integrations
- Automated payouts
- Agency CRM features
- Creator media-kit generation
- Benchmark pricing by city/niche

## 11. MVP feature priority

| Feature | Priority |
| --- | --- |
| Influencer registration | Essential |
| Social profile and portfolio | Essential |
| Agency registration | Essential |
| Campaign creation | Essential |
| Campaign feed | Essential |
| Apply/interested button | Essential |
| Campaign-specific discussions | Essential |
| Agency dashboard | Essential |
| Notifications | Essential |
| Payment processing | Later |
| AI creator matching | Later |
| Advanced analytics | Later |

## 12. Release readiness checklist

- UI kit approved
- Creator and agency journeys tested end to end
- Permissions tested
- Database migrations and seed verified
- Backups/export tested
- Error monitoring configured
- Privacy policy and terms reviewed
- Moderation process staffed
- Support contact published
- Analytics events defined
- Mobile and desktop screenshots reviewed
- Free-tier limits and upgrade triggers documented

## 13. Status (27 December 2026)

Phase 1 is **in progress, not complete**.
- Done: workspace, Turborepo, web shell, API `/health`, tokens, Button, Badge, Field, Card, creator app shell (nav links are placeholders), theme toggle, Lucide icons, self-hosted fonts, form, feedback, status-tracker and dialog components, partial `/ui-kit`, error/loading/not-found, API error envelope, request logging and PORT/NODE_ENV validation, ESLint, Playwright journeys for the preview screens, contrast tests, CI file (never run on a CI host).
- Remaining: all other components in doc 04, shadcn/Radix, agency and admin shells, PWA, `packages/types`, `packages/config`, `packages/db`, accessibility checks, validation of later environment settings, readiness check.

Preview screens (sample data, no API): campaign feed at /home, campaign detail with apply form.

Update: /home and /campaigns/[slug] exist as sample-data previews, built ahead of the Phase 1 gate at the owner's request. No auth, database or API.
Also added: /my-campaigns and /profile previews.
Also added: /agency/new and /agency/applicants previews (no auth; rules enforced in the UI only).
Also added: /communities and /communities/[slug] previews (UI only at the time; the demo rules file has since been removed). Agency demo at /agency/community (announce, pin, answer, remove). Missing: report queue, member management; notifications; rate limits; API and database.

Phase 2 in progress: packages/db covers identity, agencies, campaigns and applications, tested on in-memory Postgres. Community, deliverable, payment and notification rules added. Missing: auth, hosted database, API use, full seed data. Status history, audit log and selection limit are done in packages/db (not concurrency-tested on a real server).

Update: the API now serves campaign and application endpoints on sample data with a stand-in login (docs/07). Screens do not call it. Next: missing screens (onboarding, saved campaigns, deliverables, notifications, admin). Still missing: real login, hosted database, saved data.

Update: sample-data screens added at /onboarding, /saved, /deliverables, /notifications and /admin. Nothing is saved; /admin has no access control.

Update: PWA basics done (manifest, icons, offline page; installation not yet tried on a real phone). Next: accessibility checks, then the kit components the screens need. Billing, polls, charts and map are deferred.

Update: axe (WCAG A/AA rules) passes on 14 screens in light and dark, and one keyboard check passes. Not done: screen-reader testing, forms and dialogs after interaction, `/ui-kit`.

Update: step 4c done (components the current screens use). Next: step 5, real login and hosted database (needs Supabase).

Update: step 4d done (four screens on the API, stand-in login). Next: 4e missing marketplace rules and fields, 4f deliverable review, then step 5.

Update: step 4e done. Next: 4f deliverable review for agencies, then step 5.

Update: step 4f done (deliverable review and payment records). Next: step 5, login and database (needs Supabase).

Update (28 December 2026): step 5 started, in parts. 5a: Supabase project and local `.env` (docs/13). 5b: migrations and API on Supabase. 5c: real login. 5d: remaining screens save data. Found by simulation, to fix in 5b: on a non-superuser database owner, as on Supabase, `set local role app_user` is denied until the role is granted to that owner. Without the fix, campaign reads and applications would fail.

Update (28 December 2026): 4f passed on Windows. 5b code done: migration 0009, `pnpm db:setup`, `pnpm api:supabase`. On local PostgreSQL 16 with a non-superuser owner: apply to paid journey, data kept after restart, two simultaneous selections for the last spot gave one selection. **Not run on Supabase** (the owner's work laptop cannot reach it). Next: 5c real login.

Update (28 December 2026): 5b passed on Windows. 5c code done: sign-in, sign-out, token checks. Not done: sign-up screen, password reset, Google sign-in, redirect of signed-out visitors, and any use of it on Supabase. Next: 5d, profile saving so a new user can apply.

Update: tables created on Supabase through the SQL Editor (the app has not connected to them yet). 5d part 1 done: creator profile saving. Left in 5d: agency new campaign, saved, communities, admin.

Update: 5d part 2 done: agencies create and publish campaigns from the screen. Left in 5d: saved, communities, admin. Still missing: creating an agency and adding its members; storing category, deliverables and follower range; editing and closing from the screen.

Update (28 December 2026, deployment): web and API are live on Vercel with Supabase. The owner confirmed sign-in, profile save, admin, agency registration, verification and publishing. Not yet tried live: apply to paid, communities, pause, votes, blocking.
Phase gates have not been closed: Phases 3 and 4 were built in part before earlier phases met their checklists. Release readiness (section 12) is not met.

Update (29 December 2026): built after deployment: sign-up and reset, account deletion, legal drafts, Content-Security-Policy, Instagram and description, follower limit, applicant comparison, reviews (from Phase 4), portfolio and rates. On 29 December 2026 the owner ran, on Windows: lint, typecheck, tests (35 passed), build and browser tests (119 passed, 5 skipped). Phase gates are still not closed.
