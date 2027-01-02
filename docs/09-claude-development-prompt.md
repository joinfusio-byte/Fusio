# Claude Development Prompt

## 0. Canonical production prompt

The production handoff package contains `START-HERE-CLAUDE-PROMPT.md`, which is the canonical copy-paste prompt to give Claude Code. It instructs Claude to read every Markdown document and the UI Kit v1.1 HTML reference first, work in approval-gated phases, meet production engineering/testing standards, and update all affected Markdown docs, changelog, decision log and backlog status in the same change as the code.

Keep `CLAUDE.md` from the handoff package in the repository root as standing project instructions. The prompt in this document remains the detailed background version; if wording differs, `START-HERE-CLAUDE-PROMPT.md` and `CLAUDE.md` govern production execution.

## 1. Which Claude model to use

Checked on 27 December 2026.

### Recommended workflow

- **Claude Opus 5.6:** initial architecture, database design, authentication/permissions, UI-kit foundation, complex debugging and code review
- **Claude Sonnet 5.6:** most screens, components, CRUD features, forms, tests and routine refactoring
- **Claude Haiku 5.5:** documentation, repetitive edits, simple tests and small fixes

If only one model can be selected for initial development, choose **Opus 5.6** or the latest Opus model available in the Claude plan. Architecture and permission mistakes are more expensive to repair than routine feature code.

Anthropic describes Opus 5.6 and Sonnet 5.6 as models for coding, analysis and design, with Opus doing more to check its work and Sonnet being dependable for high-volume work.

Source: <https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6>

## 2. Complete prompt for Claude Code

Copy the following prompt into a new Claude Code session in the project repository.

```text
You are the senior product engineer, frontend architect, backend architect and design-system lead for a new startup called Fusio.

Do not rush into building the entire product in one uncontrolled pass. Work in clearly separated phases, verify each phase, and stop at the approval gates I specify.

PRODUCT
Fusio is a hyperlocal influencer-marketing marketplace combined with a creator community.

It connects:
1. Influencers/content creators
2. PR and influencer-marketing agencies
3. Brands/local businesses

Positioning: marketplace first, community as the retention layer.
Launch: several Indian cities, not only Coimbatore.
Later expansion: Chennai, Bengaluru, Kochi and other Indian cities.

Core value:
- Creators discover and apply for paid local campaigns.
- Agencies publish campaigns and manage applicants.
- Each campaign has a controlled discussion community.
- Application, selection, deliverable and payment status are transparent.
- Verified profiles, completed-campaign history and payment reputation build trust.

PRIMARY USERS AND FLOWS

Creator:
- Register and complete profile
- Add social accounts, niches, city, languages, portfolio and rate card
- Discover/search/filter campaigns
- View campaign details
- Apply in under 30 seconds using saved profile
- Join campaign community
- Track application status
- Submit deliverables
- See approval and payment status
- Receive notifications

Agency/brand:
- Register organisation and invite team members
- Create and publish campaigns
- Preview campaign exactly as creators see it
- View, filter, shortlist, compare and select applicants
- Communicate through campaign community/announcements
- Review and approve deliverables
- Track payment status
- View campaign performance and pipeline

Admin:
- Verify creators and agencies
- Moderate campaigns, posts, comments and reports
- Manage users, categories, cities and featured campaigns
- View audit logs and basic platform metrics

TECH STACK

Use a TypeScript monorepo with pnpm workspaces and Turborepo:

apps/
  web/       Next.js App Router PWA
  api/       NestJS API
  worker/    Background jobs, created only when the first real job is implemented

packages/
  ui/        Shared design system and components
  db/        Drizzle schema, migrations and seed data
  types/     Shared Zod schemas, API contracts and TypeScript types
  config/    Shared TypeScript, ESLint, Tailwind and environment config

Frontend:
- Next.js with React and strict TypeScript
- Tailwind CSS
- shadcn/ui patterns with Radix primitives where appropriate
- Lucide icons
- TanStack Query for server state
- Zustand only for small client-only state
- React Hook Form with Zod validation
- Plus Jakarta Sans for headings
- Inter for body and UI text

Backend:
- NestJS modular monolith
- PostgreSQL through Supabase initially
- Supabase Auth
- Supabase Realtime for community/notifications where appropriate
- Drizzle ORM and SQL migrations
- Zod request/response validation
- OpenAPI documentation
- Redis/BullMQ only when background jobs are actually introduced
- Cloudflare R2 behind a storage adapter for portfolio/campaign media
- Sentry and PostHog behind environment-controlled configuration

Do not use microservices.
Do not build a native app yet.
Do not implement real payments or escrow yet.
Do not scrape Instagram.
Do not invent API keys or credentials.

ARCHITECTURE RULES

- One responsive website with separate desktop, tablet and mobile layouts.
- Desktop: creators and visitors use a top header, business and admin use a sidebar; wider content, right rail where useful, tables for agency work.
- Mobile: single-column cards, sticky actions and bottom navigation.
- Same domain, API, database and accounts for every layout.
- Public campaign and creator-profile pages must support SEO and social-sharing metadata.
- Private dashboards must never rely only on hiding UI for security.
- Enforce authentication, role permissions and ownership in the API.
- Use Supabase Row Level Security as defence in depth where applicable.
- Never expose service-role keys or secrets to the browser.
- Validate every environment variable at startup.
- Use cursor pagination for feeds, applications, posts and notifications.
- Add database indexes for city, niche, status, deadline and foreign keys.
- Prevent duplicate applications with a database unique constraint.
- Use soft deletion and audit logs for important marketplace actions.
- Keep business logic in domain services, not controllers or React components.
- Keep the database portable PostgreSQL; avoid unnecessary Supabase-specific lock-in outside Auth/Realtime.

DESIGN SYSTEM: SINGLE SOURCE OF TRUTH

Before building product screens, implement the complete Fusio UI kit in packages/ui and expose it at /ui-kit in development. (Removed in UI reset 5c-5.)

Brand tokens:
- Creator Violet: #6C3CE9
- Coral Spark: #FF6B4A
- Deep Ink: #18122B
- Earn Green: #12B76A
- Soft Lavender background: #FAF9FF
- Surface: #FFFFFF
- Muted text: #6B7280
- Border: #E7E2F5
- Dark background: #100D1A
- Dark surface: #1B1729
- Dark primary: #8B5CF6
- Dark coral: #FF7A5C

Define semantic tokens for background, surface, text, muted text, border, primary, accent, success, warning, danger, information and focus. Components must use semantic tokens, not random hard-coded colours.

The UI kit must include:
- Logo and brand usage
- Colour palette, ramps and semantic tokens
- Typography scale
- Spacing, radius, border, shadow, grid and breakpoints
- Icon sizes and usage
- Buttons, icon buttons, FAB and links
- Inputs, textarea, select, multi-select, search, OTP, password, phone, currency, date/time, file upload, sliders, steppers, checkbox, radio and switches
- Chips, badges, tags, avatars and avatar groups
- Tabs, segmented controls, accordion, breadcrumbs, pagination and steppers
- Desktop topbar (sidebar for business and admin), mobile header/bottom navigation
- Cards, lists, tables, kanban, calendar, timeline, charts and stat blocks
- Modal, drawer, bottom sheet, dropdown, popover, tooltip and context menu
- Toasts, alerts, banners and inline validation
- Progress bars, progress rings and application-status tracker
- Ratings and reviews
- Image/video/portfolio tiles
- Skeleton, loading, empty, error, offline and permission states
- Campaign card and campaign summary
- Creator card/profile header/rate card
- Agency card and applicant comparison
- Application status and deliverable approval
- Payment status
- Community post, comment and composer
- Notification item
- Auth and onboarding patterns
- Pricing components

Every component must define variants, sizes and states where applicable:
default, hover, active, focus-visible, selected, disabled, loading, success, warning, error, empty and skeleton.

Support light and dark themes.
Meet WCAG AA contrast.
Minimum mobile touch target: 44px.
All interactive elements must work with keyboard and have visible focus.
Respect prefers-reduced-motion.

No product screen may invent a new button, card, input, badge, spacing value or colour when a UI-kit component/token already exists. If something is missing, add it to the UI kit first, document it, then use it.

DATABASE DOMAIN

Design the schema for at least:
- users
- creator_profiles
- creator_social_accounts
- creator_portfolio_items
- agencies
- agency_members
- campaigns
- campaign_requirements
- applications
- campaign_members
- community_posts
- community_comments
- post_reactions
- notifications
- deliverables
- reviews
- reports
- subscriptions
- payments
- audit_logs

Campaigns must use structured fields for city, category, deliverables, compensation type, minimum/maximum pay, follower range, creators required, application deadline, visit/posting dates and status. Do not store everything only inside a description.

Application status flow:
Applied -> Shortlisted -> Selected -> Content Submitted -> Approved -> Paid
Also support Rejected, Withdrawn and Closed without deleting history.

PHASE 0: PLAN FIRST

First inspect the repository. If it is empty, say so.

Before writing product code, present:
1. Proposed monorepo/file structure
2. Architecture diagram in text
3. Database entities and relationships
4. Authentication and permission model
5. Route map for creator, agency and admin
6. UI-kit component inventory
7. Phase-by-phase implementation plan
8. Risks, assumptions and decisions needing my approval
9. Exact commands you will use for install, development, lint, typecheck, tests and build

Then STOP and wait for my approval.
Do not scaffold or install packages during Phase 0.

PHASE 1: FOUNDATION

After I approve, build only:
- Monorepo and shared configuration
- Next.js web app shell
- NestJS API shell with health endpoint
- Environment validation and .env.example
- Design tokens and complete UI-kit package
- /ui-kit showcase (Removed in UI reset 5c-5.)
- Responsive desktop/mobile app shells
- Light/dark theme
- Error, loading and not-found states
- README with setup and architecture
- CI for lint, typecheck, tests and build

Verify desktop, tablet and mobile layouts with screenshots.
Run lint, typecheck, tests and production build.
Report exact results and stop for approval.

PHASE 2: DATABASE, AUTH AND SEED DATA

After approval:
- Implement Drizzle schema and migrations
- Configure Supabase Auth integration
- Implement creator, agency and admin roles
- Implement agency memberships and permissions
- Add Row Level Security policies where applicable
- Add realistic multi-city seed data for creators, agencies and campaigns
- Add database and authorization tests
- Document local/hosted Supabase setup without committing secrets

Stop and report before building product flows.

PHASE 3: CORE VERTICAL SLICE

After approval, implement one complete working slice:
- Creator onboarding/profile
- Campaign discovery with search and filters
- Campaign details
- Apply flow
- My Campaigns status tracking
- Campaign community posts/comments/reactions
- Agency campaign creation with live preview
- Agency applicant list, shortlist, comparison and selection
- Notifications for important status changes
- Deliverable submission and approval
- Payment-status tracking without real payment processing

Use the UI kit exclusively.
Do not add payments, AI matching, native mobile or advanced analytics in this phase.

ENGINEERING STANDARDS

- Strict TypeScript; do not use any unless you explain why it is unavoidable.
- Small, focused components and services.
- No duplicated business logic between web and API; share schemas/contracts.
- Add unit tests for domain rules and permissions.
- Add integration tests for critical API flows.
- Add Playwright tests for creator application and agency selection journeys.
- Test loading, empty, error and permission-denied states.
- Optimise images and avoid loading unnecessary profile/campaign data.
- Add accessible labels, semantic HTML and keyboard navigation.
- Never claim something works without running it.
- If a command fails, diagnose and fix the root cause; do not hide failures.
- Do not change unrelated files.
- Keep a short decision log for important architecture choices.

REPORT FORMAT AFTER EVERY PHASE

Report:
1. What was completed
2. Files/modules created or changed
3. Commands run and exact pass/fail results
4. Screenshots or routes I should inspect
5. Known limitations or unresolved issues
6. Recommended next phase
7. Decisions requiring my approval

Start with Phase 0 only.
```

## 3. Follow-up prompt after reviewing the plan

```text
Approved. Execute Phase 1 only, using the plan above. Build the foundation and complete UI kit, verify desktop/tablet/mobile, run lint, typecheck, tests and production build, then stop and report. Do not start database/auth or product screens yet.
```

## 4. Prompting rules for later phases

- Approve one phase at a time.
- Ask Claude to inspect existing code before changing it.
- Require exact test/build results.
- Require screenshots for UI work.
- Reject one-off styles that bypass the UI kit.
- Ask for a decision log when architecture changes.
- Use Opus for review of auth, permissions, schema and payments.
- Use Sonnet for implementation of well-specified screens and features.
