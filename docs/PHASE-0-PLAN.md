# Phase 0: Plan and architecture

**Date:** 27 December 2026 · **Status:** Approved · **Code written:** none · **Packages installed in the project:** none

## 1. What was read and inspected
All files listed in the start prompt, plus README.md and MANIFEST.md. All 18 checksums in MANIFEST.md match. The HTML kit was inspected by script (tokens, sections, breakpoints, selected wording) and loaded at 1280px and 390px with no script errors and no page-level horizontal overflow. It was not reviewed screen by screen.
The upload holds documentation and the UI kit only: no application code, tests, migrations or git history.

## 2. Conflicts and gaps (approval needed)
All recommendations approved on 27 December 2026.

| ID | Conflict or gap | Recommendation |
|---|---|---|
| D1 | Contact reveal is "shortlist or selection" (docs 01, 10); the kit says shortlisting throughout; no point is fixed | Reveal phone/WhatsApp at **Selected**. Shortlisting can be done in bulk, so it is an easier way to harvest numbers. Update kit copy. |
| D2 | Kit hides exact rates until shortlisting; PRD shows a starting rate and filters applicants by quote | The application quote is visible to that agency at once. Public profile shows "from ₹X". Full rate card after shortlisting. |
| D3 | Kit has a disabled "Public phone number" toggle ("Available after verification") | Remove. Contact details are never public. |
| D4 | Kit includes direct-message chat; PRD has none, no data model, and doc 01 excludes "DM between everyone" | Leave chat out of the MVP. |
| D5 | Status colours differ: doc 04 gives success #12B76A, warning #F59E0B, danger #DC2626; kit uses darker #0B9455, #D97706, #D13438 | Keep brand hexes for decoration; add accessible text/fill shades (see section 3). |
| D6 | PRD MVP slice includes reviews; roadmap puts reviews in Phase 4 and the Phase 3 prompt omits them | Reviews in Phase 4; MVP is not complete until then. |
| D7 | Phase 3 community needs reporting and audit events; moderation and audit are Phase 4 | Audit log table in Phase 2; report/block and remove-content in Phase 3; queues and dashboards in Phase 4. |
| D8 | Kit states "phone OTP first"; doc 10 lists auth method as open | Phase 2: Google and email. Phone OTP once an SMS provider, its cost and Indian sender registration are checked. |
| D9 | Doc 10 still asks NestJS vs Next.js full-stack; CLAUDE.md and the prompt mandate NestJS | Mark resolved: NestJS. |
| D10 | Pipeline shows "Content Live"; application flow has "Content Submitted"; deliverables have "Published/live" | Application stage is "Content Submitted"; "Published" lives on the deliverable only. |
| D11 | No transition rules for Closed or Cancelled; reapply rule undefined | See section 6. |
| D12 | Roadmap Phase 5 is the private beta; prompt Phase 5 is hardening before it | Phase 5 = hardening, then beta. Update the roadmap. |

Also stale, no decision needed: doc 09's embedded prompt omits Cancelled (START-HERE governs); doc 12's table still marks items "Missing" that it says v1.1 implemented.

## 3. Accessibility findings (computed contrast; normal text needs 4.5:1)
| Pair | Ratio | Fix |
|---|---|---|
| White on coral #FF6B4A | 2.82 | Dark ink text on coral |
| White on green #12B76A (also the kit's "selected" badge) | 2.62 | Fill #087443 |
| Amber #F59E0B text on white | 2.15 | Text #B45309 |
| Kit success #0B9455 text on white | 3.90 | Text #087443 |
| Kit warning #D97706 text on white | 3.19 | Text #B45309 |
| White on dark primary #8B5CF6 | 4.23 | Button fill #6C3CE9 in dark theme too |
| Muted #6B7280 on kit surface-2 #F6F3FF | 4.42 | Use secondary text #554B78 there |

The border #E7E2F5 on white is 1.27:1: fine as a divider, too faint to be the only outline of an input (3:1). The kit's small button is 38px high, under the 44px minimum on touch screens.

## 4. Architecture
```text
Browser / PWA (apps/web, Next.js)
   | HTTPS, Supabase access token          | Realtime (read only, RLS)
   v                                       v
apps/api (NestJS modules) ----------> Supabase Postgres + Auth
   |  identity, profiles, organisations, campaigns, applications,
   |  community, deliverables, payments, notifications, moderation, audit
   +--> storage adapter --> Cloudflare R2 (public portfolio / private deliverables)
   +--> outbox table --> apps/worker (created with the first real job: email)
```
All writes go through the API. Web never queries tables directly.

## 5. Monorepo
```text
apps/web/src/{app,features,lib}
apps/api/src/{modules/<domain>,common,config}
apps/api/test
packages/ui/src/{tokens,themes,primitives,components,patterns,domain,icons}
packages/db/{src/schema,migrations,seed}
packages/types/src
packages/config/{eslint,tsconfig,tailwind,env}
e2e/        docs/        .github/workflows/ci.yml
```

## 6. Data model
- users 1-0..1 creator_profiles 1-n social_accounts, portfolio_items
- users n-n agencies through agency_members (role); agencies 1-n agency_invites*, subscriptions
- agencies 1-n campaigns 1-n campaign_requirements, campaign_deliverables* (what is asked for)
- campaigns 1-n applications n-1 creator_profiles; applications 1-n application_status_history*
- applications 1-n deliverables; 1-0..1 payments 1-n payment_status_history*; 1-n reviews (one per side)
- campaigns 1-n campaign_members, community_posts 1-n community_comments; reactions on either
- users 1-n notifications, saved_campaigns, notification_preferences, verification_requests, blocks*, reports
- cities, categories, languages, media_assets, audit_logs, outbox*, idempotency_keys*

\* proposed additions to doc 07.

**Integrity:** money as integer paise; timestamps in UTC, shown in IST; partial unique index on (campaign_id, creator_profile_id) for active applications; row lock or version check on status changes; selection cannot exceed creators_required.

**Application transitions**
| From | To | Actor |
|---|---|---|
| Applied | Shortlisted, Rejected / Withdrawn | Agency / creator |
| Shortlisted | Selected, Rejected / Withdrawn | Agency / creator |
| Applied, Shortlisted | Closed (campaign closes or fills) | System |
| Selected | Content Submitted | Creator |
| Selected, Content Submitted | Cancelled, with reason | Either |
| Content Submitted | Approved (all required deliverables approved) | Agency |
| Approved | Paid (same transaction as payment = Paid) | Agency |

"Changes requested" is a deliverable state; the application stays Content Submitted. "Overdue" is computed from due dates. Reapply is allowed after Withdrawn while the campaign is open, not after Rejected. Barter-only work needs a completion rule because Paid does not apply: recommend it ends at Approved.

## 7. Authentication and permissions
Supabase issues the token; the API verifies it, loads the user and suspension state, then checks role, membership, ownership and resource state.

| Action | Owner | Admin | Member | Viewer |
|---|---|---|---|---|
| View campaigns, applicants | yes | yes | yes | yes |
| Create/edit drafts, shortlist, answer community | yes | yes | yes | no |
| Publish/close, select/reject, approve deliverables | yes | yes | no | no |
| Update payment status | yes | yes | no | no |
| Manage team and agency profile | yes | yes (not owners) | no | no |
| Billing, transfer or delete organisation | yes | no | no | no |

Creators act only on their own profile, applications and deliverables. Platform admin is a separate server-side grant, never self-assigned.

## 8. Route map
- **Public:** `/`, `/campaigns/[slug]`, `/creators/[handle]`, `/agencies/[slug]`, `/login`, `/signup`, legal pages
- **Creator:** `/onboarding`, `/home`, `/discover`, `/saved`, `/campaigns/[slug]/apply`, `/communities`, `/communities/[campaignId]`, `/my-campaigns`, `/my-campaigns/[id]`, `/profile`, `/notifications`, `/settings`
- **Agency:** `/agency/[slug]/{dashboard,campaigns,campaigns/new,team,settings,billing}`, `/agency/[slug]/campaigns/[id]/{edit,applicants,compare,community,deliverables,payments}`
- **Admin:** `/admin/{verifications,reports,users,campaigns,catalogue,audit,metrics}`
- **Development only:** `/ui-kit` (Removed in UI reset 5c-5.)

## 9. UI-kit inventory and build order
1. Tokens, themes, type, spacing, icons (Lucide)
2. Actions and forms
3. Identity, labels, navigation, app shells
4. Overlays and feedback, including loading/empty/error/offline/permission states
5. Data display: table, kanban, timeline, status tracker, charts
6. Marketplace domain cards, community, auth/onboarding
7. v1.1 additions: media, carousel, lightbox, countdown, sortable, map marker, admin, settings, billing, polls

The prompt requires the complete kit in Phase 1, so all seven are in it. This is a large phase. Billing, polls, charts and map have no MVP screen; deferring them would shorten it, but needs your approval.

## 10. Phase plan
| Phase | Scope | Gate |
|---|---|---|
| 1 | Monorepo, shells, env validation, full UI kit, CI | UI and foundation approval |
| 2 | Schema, auth, roles, RLS, audit table, seed, authorization tests | Data and permissions approval |
| 3 | Marketplace vertical slice, report/block | Creator and agency journeys pass |
| 4 | Verification, moderation, disputes, reviews, admin | Approval |
| 5 | Security, backups and restore, observability, accessibility, performance, staging, beta | No production deploy without approval |

## 11. Risks and assumptions
- **RLS may protect nothing for API traffic.** A table-owner or service connection bypasses it. Phase 2 needs a restricted database role with per-request claims, and tests that prove denial.
- **Trust data is self-reported.** Follower and engagement figures must be labelled unverified until checked.
- **Minors:** recommend 18+ only at launch, pending legal advice.
- **Free tiers:** pausing and limited backups make Supabase free unsuitable once real users depend on it (doc 06). Vercel Hobby cannot host a commercial launch (doc 05).
- **Scope:** the Phase 1 kit and Phase 3 slice are each large; review them in smaller commits.
- **Cold start:** recruit agencies and creators alongside the build.
- **Assumed for now:** English only, 18+, creators see applicant counts but not other applicants, agencies cannot contact non-applicants, barter is allowed and labelled.

## 12. Commands (planned, not run)
```bash
corepack enable        # or install pnpm directly if the Node version lacks corepack
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test              # unit and integration (Vitest)
pnpm test:e2e          # Playwright, including accessibility checks
pnpm build
pnpm db:generate       # from Phase 2
pnpm db:migrate
pnpm db:seed
```
Latest npm versions seen on 27 December 2026: pnpm 12.31.0, turbo 2.11.17, next 16.5.3, @nestjs/core 12.7.6, drizzle-orm 0.45.4. Phase 1 pins exact versions after checking compatibility and release age, and pins a Node LTS.
