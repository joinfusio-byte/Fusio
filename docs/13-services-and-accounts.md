# Services and accounts

All accounts are registered with joinfusio@gmail.com (as stated by the owner, 28 December 2026).
Never put passwords, keys, tokens or connection strings in this file, in Git or in chat.

| Service | Planned use (docs/05) | Status on 28 December 2026 | Connected in |
|---|---|---|---|
| GitHub | Source code and CI. Repo `joinfusio-byte/Fusio` (SHA-256), branch `main` | In use | Done |
| Supabase | PostgreSQL, login, realtime. Organisation `Fusio`, region Mumbai | Account ready. Project creation not confirmed | Step 5 |
| Cloudflare | DNS, CDN and firewall; R2 for media | Account ready. Nothing configured | R2 when uploads are built, the rest at deployment |
| Vercel | Web app hosting. Team `Fusio` (Hobby) | Account ready. No project created | Step 6 |

## Notes
- The API also needs a host (docs/05 lists options). Not chosen yet.
- Vercel Hobby is for non-commercial use. A business launch needs a paid plan or another host.
- Never set `DEV_LOGIN` on a hosted server.
- Turn on two-factor authentication for the Gmail account and every service, and keep recovery codes safe.
- Secrets go in a local `.env` file (ignored by Git) and, later, in each host's environment settings.

## Hosting (approved 28 December 2026)
Vercel for web and API, Supabase for database and sign-in, Resend for email (later), Cloudflare R2 for uploads (later). Not yet deployed. Check settings and prices in each dashboard.

Two Vercel projects from the one repository, both in Mumbai (`vercel.json` in each app). Set variables for Production only. Set Node.js to 24.x, and `ENABLE_EXPERIMENTAL_COREPACK=1` so the pinned pnpm is used.

| Project | Root directory | Variables |
|---|---|---|
| `fusio-api` | `apps/api` | `NODE_ENV=production`, `SUPABASE_URL`, `DATABASE_URL` (transaction pooler, port 6543), `DATABASE_CA` |
| `fusio-web` | `apps/web` | `API_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` |

1. Run the SQL files up to 0013 first.
2. Deploy `fusio-api` and open `/health` on its production address. It should show `ok`.
3. Deploy `fusio-web` with `API_URL` set to that address.
4. Sign in with the test user, then run `packages/db/supabase/make-admin.sql`.

Never set `DEV_LOGIN` on Vercel. Every push to `main` deploys both projects.
Unverified until the first deployment: the monorepo build on Vercel, and Vercel's handling of this SHA-256 repository.
Vercel Hobby is for non-commercial use; a commercial launch needs Pro. Supabase Free has limited backups (docs/06).

## Supabase setup (step 5)
Checked against Supabase documentation on 28 December 2026.

| Setting | Value |
|---|---|
| Project | `fusio` in organisation `Fusio`, region Mumbai (ap-south-1), Free plan |
| GitHub integration | Not connected. Migrations are Drizzle |
| Data API (Integrations > Data API) | Off. The web app never queries tables directly |
| JWT signing keys | Current key asymmetric (ECC P-256), so the API needs no shared secret |
| Database password | Letters and digits only, 24 or more, kept in a password manager |

Local `.env` (repo root): `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`. The secret key, legacy `anon` and `service_role` keys and the legacy JWT secret are not needed.

Use the session pooler: the direct database host is IPv6 only on the Free plan. Port 5432 must be reachable; an HTTP proxy does not carry database connections.

The database connection also needs Supabase's CA certificate, saved as `supabase-ca.crt` in the project folder (not yet checked against a real project). On 28 December 2026 the owner's work laptop could not resolve the database host, so nothing has been connected to Supabase yet.

Project created on 28 December 2026. The dashboard showed the GitHub integration connected to `joinfusio-byte/Fusio`; it should be disconnected (Project Settings > Integrations). Turn off public sign-ups while there is no sign-up screen.
