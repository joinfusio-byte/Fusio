# Database and Free Tier

**Free-tier figures checked:** 27 December 2026  
**Warning:** Provider limits change. Recheck official pricing before launch, migration or purchase.

## 1. Database decision

Use **PostgreSQL**.

Fusio is highly relational:

- Creators apply to campaigns.
- Agencies shortlist and select applicants.
- Selected creators join communities.
- Deliverables, approvals, payments and reviews follow.
- Reports, notifications and audit logs reference users and campaigns.

PostgreSQL provides joins, transactions, constraints, indexes, full-text search and reporting that fit this model. MongoDB/Firebase are not recommended as the primary database for this marketplace.

## 2. Free PostgreSQL options

### Supabase — recommended for MVP

Free plan at time of checking:

- 500 MB database
- Shared CPU and 500 MB RAM
- 50,000 monthly active auth users
- 5 GB egress plus 5 GB cached egress
- 1 GB file storage
- Authentication and Realtime included
- Free projects may pause after a week of inactivity

Why it fits:

- Database, auth and realtime in one service
- Row Level Security
- Fast MVP development
- Standard PostgreSQL connection for ORM/tools

Catches:

- Small database and egress allowance
- Shared compute
- Inactivity pausing
- Limited/no automatic backups on free tier; maintain exports and upgrade before real customers depend on it

Source: <https://supabase.com/llms-full.txt>

### Neon — strong database-only alternative

Free plan at time of checking:

- 1 GB PostgreSQL storage per project
- 100 compute-hours per project/month
- 5 GB public network transfer per project
- Autoscaling up to 2 compute units
- Compute scales to zero after inactivity and wakes on query

Why it fits:

- Larger free database than Supabase
- No week-long project pause
- Branching and pay-as-you-go growth path

Catches:

- Compute-hour and egress limits
- Authentication/realtime/product backend must be assembled separately or through Neon's newer services
- Always-active traffic can consume compute hours

Source: <https://neon.com/docs/introduction/plans>

### Aiven

Free PostgreSQL has been offered with approximately:

- 1 GB storage
- 1 CPU
- 1 GB RAM
- Single node
- Around 20 connections and no connection pooling
- Possible power-off after inactivity

The connection limit makes it less attractive for a growing web API.

### Prisma Postgres

Free storage can be larger, but SQL-operation limits can be consumed quickly by a feed-heavy marketplace. Evaluate current operation pricing before considering it.

### Render

Do not use Render free PostgreSQL for production data. Its free database has expired after 30 days, followed by a limited grace period before deletion.

## 3. How to get Supabase free hosting

1. Create a Supabase account.
2. Create a new project.
3. Choose a region close to the API server and initial users.
4. Save the project URL, anon/public key and database connection strings in environment variables.
5. Use the pooled connection string for the API where appropriate.
6. Use the direct connection for migrations if required by the ORM/provider guidance.
7. Run Drizzle migrations.
8. Configure Auth redirect URLs for local, preview and production domains.
9. Enable Row Level Security and write policies.
10. Seed development data separately from production.
11. Schedule database exports while on the free tier.
12. Never commit service-role keys or database passwords to Git.

## 4. How many users can free tiers support?

There is no exact user number. Capacity depends on:

- Monthly active users versus registered users
- Sessions per user
- API calls per session
- Database payload per session
- Caching
- Image/media location
- Community activity
- Query quality
- Concurrent usage

Assumptions for estimates below:

- Images are stored in Cloudflare R2, not PostgreSQL.
- Database stores mainly text and metadata.
- Feeds are paginated.
- API selects only required fields.
- Popular campaign data is cached where practical.

### Supabase free estimate

- Comfortable range: approximately **2,500–10,000 monthly active users**
- Registered, mostly inactive profiles: potentially **20,000–50,000**
- Practical bottleneck: 5 GB egress, 500 MB database and shared CPU
- The 50,000 monthly-active-auth-user allowance does not mean the free database can comfortably serve 50,000 active marketplace users.

Egress illustration:

| Database data per session | Sessions within 5 GB |
| ---: | ---: |
| 50 KB | About 100,000 |
| 200 KB | About 25,000 |
| 500 KB | About 10,000 |

### Neon free estimate

- Comfortable range: approximately **2,000–8,000 monthly active users**
- Possibly around 10,000 light users with strong caching
- Practical bottleneck: 100 compute-hours and 5 GB transfer
- 1 GB storage is less restrictive than Supabase for text data

### Aiven free estimate

- Comfortable range: approximately **1,000–5,000 monthly active users**
- Practical bottleneck: small instance and connection limit

### Prisma Postgres estimate

- Comfortable range for this feed-heavy product: approximately **500–2,000 monthly active users**, depending on current SQL-operation allowance and query count.

### Concurrent users

A well-cached free setup might support approximately:

- 50–200 people browsing concurrently
- 10–50 people performing heavier actions concurrently, such as applying, posting or loading agency dashboards

These are planning estimates, not provider guarantees.

## 5. Media storage

Cloudflare R2 free allowance at time of checking:

- 10 GB-month standard storage
- 1 million Class A/write operations monthly
- 10 million Class B/read operations monthly
- Free egress

Source: <https://developers.cloudflare.com/r2/pricing/>

Store only media metadata and URLs in PostgreSQL.

## 6. Upgrade triggers

Move off the free database when any of these occur:

- Database approaches 350 MB on Supabase free
- Monthly egress approaches 3.5 GB
- Around 1,000 daily active users
- Paying agencies depend on uptime
- Reliable automated backups are required
- Inactivity pausing becomes a risk
- Query latency affects campaign/application flows

At that point, compare Supabase Pro, Neon paid usage and managed PostgreSQL in Mumbai/Singapore based on actual metrics.

## 7. Portability rules

To avoid lock-in:

- Keep schema in standard PostgreSQL/Drizzle migrations.
- Keep business logic in the API.
- Use Supabase-specific features mainly for Auth and Realtime.
- Keep media behind a storage adapter.
- Maintain tested `pg_dump`/restore procedures.
- Avoid storing critical business state only in a provider dashboard.
