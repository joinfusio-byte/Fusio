# Technical Architecture

## 1. Recommended stack

### Frontend

- Next.js with React and strict TypeScript
- Tailwind CSS
- shadcn/ui patterns and Radix primitives
- Lucide icons
- TanStack Query
- Zustand for small client-only state
- React Hook Form and Zod
- PWA support

### Backend

- NestJS modular monolith
- PostgreSQL
- Supabase Auth and Realtime initially
- Drizzle ORM and migrations
- Zod shared contracts
- OpenAPI documentation
- Redis/BullMQ when background jobs are introduced
- Cloudflare R2 for media
- Sentry for errors
- PostHog for product analytics

### Repository

TypeScript monorepo using pnpm workspaces and Turborepo:

```text
apps/
  web/       Next.js PWA
  api/       NestJS API
  worker/    Background jobs when first real job is needed

packages/
  ui/        Design system
  db/        Drizzle schema, migrations, seed
  types/     Zod schemas and API contracts
  config/    Shared tooling and environment config
```

## 2. Why Next.js over plain React?

Next.js is not an alternative to React; it is a framework built on React.

Plain React/Vite is suitable for a private dashboard. Fusio also has public campaign and creator-profile pages that need:

- Search-engine visibility
- Server-rendered content
- WhatsApp/social link previews
- Fast first load on mobile
- Page-specific metadata
- Image optimisation
- File-based routing

Next.js supports different rendering strategies by route:

- Public campaign/profile: server-rendered and SEO-friendly
- Feed: initial server data plus interactive client behaviour
- Agency dashboard: authenticated interactive application
- Community: interactive with realtime updates

Downsides are greater complexity and server hosting requirements. Those are justified by public discovery and sharing.

Next.js does not directly become a native Play Store app. A later Expo React Native app can reuse the API, TypeScript types and business rules while implementing native screens.

## 3. System architecture

```text
Cloudflare CDN / WAF
        |
Next.js PWA -------- Future Expo app
        |                    |
        +-------- API -------+
                    |
        +-----------+-----------+
        |           |           |
   PostgreSQL     Redis     Cloudflare R2
                    |
             Background workers
                    |
       Email / WhatsApp / Push / Payments
```

Start with a modular monolith: one API codebase and one PostgreSQL database, divided into internal modules.

API modules:

- Identity and roles
- Creator profiles
- Agency/brand profiles
- Campaigns
- Applications and selection
- Communities
- Notifications
- Deliverables
- Reviews and reputation
- Moderation and reports
- Subscriptions and payments
- Admin
- Audit logs

Split services only when a measured bottleneck requires it. Microservices at MVP stage would increase cost and slow development.

## 4. Scaling to lakhs of users

Registered users alone do not determine load. Active users, concurrent requests, payload size, media transfer and query quality matter more.

Required practices:

- Stateless API instances
- PostgreSQL connection pooling
- Cursor pagination
- Indexes on city, niche, status, deadline and foreign keys
- Select only required fields
- Cache popular campaign feeds
- Precompute expensive match/reputation values where needed
- Compress and resize images; serve through CDN
- Background queues for email, notifications and media processing
- Rate limits for OTP, posting, applications and search
- Read replica only when database reads become the bottleneck
- PostgreSQL full-text search first; Typesense/OpenSearch later if needed
- Partition or archive high-volume notifications/messages only when data proves necessary

## 5. Authentication and authorization

- Supabase Auth for initial identity
- API verifies authenticated user on every protected request
- Roles: creator, agency member, brand member, admin
- Agency membership determines organisation-level permissions
- Ownership checks for profiles, campaigns, applications and deliverables
- Supabase Row Level Security as defence in depth where applicable
- Service-role credentials only on the server
- Audit sensitive actions

## 6. Media storage

Use Cloudflare R2 behind a storage adapter.

Rules:

- Do not store image/video binaries in PostgreSQL.
- Store object key, URL, dimensions, type, size and ownership metadata.
- Use signed upload URLs.
- Validate file type and size.
- Generate thumbnails/WebP or AVIF variants.
- Separate public portfolio media from private deliverable files.

## 7. Realtime and notifications

Initial options:

- Supabase Realtime for community posts, comments and in-app notifications
- Polling fallback for critical status where appropriate
- Email for important status changes

Later:

- Mobile push through Expo/Firebase Cloud Messaging
- WhatsApp notifications after consent and cost review
- Dedicated realtime service only if scale requires it

## 8. Hosting path

Prototype/MVP:

- Web: Vercel or equivalent Next.js host
- API/worker: Railway, Render, Fly.io or a small cloud VM/container service
- Database/Auth/Realtime: Supabase
- Media/CDN: Cloudflare R2/Cloudflare

Important: Vercel Hobby is for personal/non-commercial use. A commercial launch requires an appropriate paid plan or another host.

Growth path:

- Paid Supabase or managed PostgreSQL in a region close to users/API
- Containerised API/workers on AWS ECS, Google Cloud Run, Hetzner or equivalent
- Redis for cache and queues
- Read replica and dedicated search when metrics justify them

Keep web, API and database regions geographically close to reduce latency.

## 9. Mobile app path

Phase 1: responsive PWA.

Phase 2 options:

1. Trusted Web Activity wrapping the PWA for a fast Play Store presence.
2. Expo React Native for a proper native experience.

Recommendation: PWA first; Expo after repeat usage and notification needs are proven.

## 10. Engineering standards

- Strict TypeScript
- Shared Zod schemas for API contracts
- Small focused components and domain services
- Unit tests for domain and permission rules
- Integration tests for critical API flows
- Playwright tests for creator application and agency selection
- Lint, typecheck, tests and production build in CI
- Environment validation
- `.env.example` without secrets
- Database migrations reviewed like code
- Architecture decision records for major choices
- No claim of completion without running verification

## 11. Security checklist

- Authentication and authorization on API
- Row Level Security where applicable
- Input validation and output encoding
- Rate limiting and abuse controls
- Secure file-upload validation
- Signed URLs for private files
- Secret management outside Git
- Audit logs
- Backups and restore testing before paid customers depend on the platform
- Privacy/consent review for contact details and notifications
- Dependency and vulnerability updates

## 12. Current build layout (27 December 2026)

`packages/types` (Zod request contracts) and `packages/db` compile to `dist/`; Turborepo builds them before `api`. Controllers in `apps/api` call services in `packages/db`. Reads run as the restricted `app_user` role so row rules apply; writes use the service connection after permission checks. With Supabase, the connection role must be allowed to `set role app_user`.

## Current state (28 December 2026)
Deployed: Next.js web and NestJS API on Vercel, Supabase sign-in and PostgreSQL. Listed above but not in use: shadcn/ui and Radix, TanStack Query, Zustand, React Hook Form, Supabase Realtime, Redis, R2, Sentry, PostHog, OpenAPI.
