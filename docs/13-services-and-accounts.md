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

## Hosting recommendation (28 December 2026, awaiting approval)
Figures from web searches that day; recheck in each dashboard before setting up.

| Option | API host | For | Against |
|---|---|---|---|
| A, recommended for testing | Render free web service, Singapore | No card expected, deploys from GitHub | Sleeps after 15 idle minutes, about 1 minute to wake; no Mumbai region; 750 hours a month |
| B, recommended for launch | Google Cloud Run, asia-south1 (Mumbai) | Near the database; 2 million requests, 180,000 vCPU-seconds free a month | Needs a billing account with a card; more setup |

Web: Vercel Hobby (Mumbai function region available), for non-commercial use only. A commercial launch needs Pro (USD 20 per developer a month) or another host.
Supabase Free pauses inactive projects and has limited backups (docs/06).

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
