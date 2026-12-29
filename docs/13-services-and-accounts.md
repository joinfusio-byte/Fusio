# Services and accounts

All accounts are registered with joinfusio@gmail.com (as stated by the owner, 28 December 2026).
Never put passwords, keys, tokens or connection strings in this file, in Git or in chat.

| Service | Planned use (docs/05) | Status on 28 December 2026 | Connected in |
|---|---|---|---|
| GitHub | Source code and CI. Repo `joinfusio-byte/Fusio` (SHA-256), branch `main` | In use | Done |
| Supabase | PostgreSQL, login, realtime. Project `fusio`, region Mumbai | In use. Migrations up to 0031 confirmed applied 29 December 2026 (SQL Editor or `npx supabase@latest db query --remote -f <file>`) | Done |
| Cloudflare | DNS, CDN and firewall; R2 for media | Account ready. Not configured for the app | R2 when uploads are built, DNS with the domain |
| Vercel | Web app and API. Team `Fusio` (Hobby) | Projects `fusio` (API) and `fusio-web` deployed | Done |

## Notes
- Vercel Hobby is for non-commercial use. A business launch needs a paid plan or another host.
- Never set `DEV_LOGIN` on a hosted server.
- Turn on two-factor authentication for the Gmail account and every service, and keep recovery codes safe.
- Secrets go in a local `.env` file (ignored by Git) and, later, in each host's environment settings.

## Hosting (approved 28 December 2026)
Vercel for web and API, Supabase for database and sign-in, Resend for email (later), Cloudflare R2 for uploads (later). Deployed 28 December 2026; API at https://fusio-two.vercel.app. Check settings and prices in each dashboard.

Two Vercel projects from the one repository, both in Mumbai (`vercel.json` in each app). Set variables for Production only. Set Node.js to 24.x, and `ENABLE_EXPERIMENTAL_COREPACK=1` so the pinned pnpm is used.

| Project | Root directory | Variables |
|---|---|---|
| `fusio` (API) | `apps/api` | `NODE_ENV=production`, `SUPABASE_URL`, `DATABASE_URL` (transaction pooler, port 6543), `DATABASE_CA` |
| `fusio-web` | `apps/web` | `API_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` |

1. Run the SQL files up to the newest one first. Always run new SQL before pushing the code that needs it.
2. Deploy the API project and open `/health` on its production address. It should show `ok`.
3. Deploy `fusio-web` with `API_URL` set to that address.
4. Sign in with the test user, then run `packages/db/supabase/make-admin.sql`.

Never set `DEV_LOGIN` on Vercel. Every push to `main` deploys both projects.
Confirmed at the first deployment: the monorepo build and Vercel's import of this SHA-256 repository. The API must be an ES module, and its only entry file must be `src/main.ts`.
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

The deployed API takes the CA certificate from `DATABASE_CA` and connects through the transaction pooler. The owner's work laptop cannot reach the database, so SQL is run in the SQL Editor or with the Supabase CLI over HTTPS (`db query --remote`). Do not use `db push` or `db reset`. SSL is enforced.

Still to confirm in the dashboard: GitHub integration disconnected, public sign-ups off, Data API off, two-factor authentication on each account.

## Sign-up and password reset
In Supabase, Authentication > URL Configuration: set Site URL to the web app's address, and add `<address>/onboarding` and `<address>/reset` to Redirect URLs.
Supabase's built-in email sender is for trials: it is tightly limited and, without custom SMTP, delivers only to the project team's addresses. Set up Resend with a verified domain before opening sign-up. Keep "Allow new users to sign up" off until then and until the privacy notice is published.

## Photo storage (Cloudflare R2, approved 29 December 2026)
Free allowance checked 29 December 2026: 10 GB-month of Standard storage, 1 million writes and 10 million reads a month. Check the pricing page for current figures.

1. Cloudflare > R2 > create bucket `fusio-media`. Leave public access off.
2. Bucket > Settings > CORS policy:

```json
[{"AllowedOrigins":["https://fusio-web.vercel.app"],"AllowedMethods":["GET","PUT"],"AllowedHeaders":["content-type"],"MaxAgeSeconds":3600}]
```

3. R2 > API tokens > create a token with Object Read & Write on this bucket only.
4. Vercel project `fusio` (API), Production: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`. Then redeploy.

Never paste the keys into chat or Git. If some but not all four are set, the API will not start.

## Error alerts
The `alerts` workflow checks the live app each hour. GitHub sends the failure email to whoever last changed its schedule, if failed-workflow emails are on. A private repository draws on the free Actions minutes (about 720 a month for this check, plus CI); check Billing in GitHub for the current allowance. GitHub switches off schedules in a public repository after 60 days without activity.

## Google sign-in
Free. Uses Google's button with an ID token, so no redirect goes through supabase.co.
1. Google Cloud console > Google Auth Platform: new project, External audience. Branding: app name Fusio, support email, home page `https://fusio-web.vercel.app/home`, privacy `https://fusio-web.vercel.app/privacy`, terms `https://fusio-web.vercel.app/terms`, authorised domain `fusio-web.vercel.app`. Data access: only openid, email, profile. Audience: Publish app.
2. Clients > Create client > Web application. Authorised JavaScript origin `https://fusio-web.vercel.app`. No redirect URI. For local testing also add `http://localhost` and `http://localhost:3000`.
3. Supabase > Authentication > Providers > Google: enable and paste the client ID. If it also asks for the secret, paste it there only.
4. Run `packages/db/supabase/google-only-signup.sql`. Then Authentication > Hooks > Before User Created > Postgres function `public.before_user_created`. Only after the hook is on, turn on "Allow new users to sign up".
5. Vercel project `fusio-web`: `GOOGLE_CLIENT_ID` (the client ID, which is public) and `GOOGLE_SIGNIN=1`, then redeploy.

Logo and app name (optional): verify `https://fusio-web.vercel.app/` in Search Console (URL prefix, HTML tag) with the same Google account, set the tag's content value as `GOOGLE_SITE_VERIFICATION` in `fusio-web` and redeploy. Then upload a 120x120 logo under Branding and submit for verification. Google may refuse a vercel.app address; a domain of our own is then needed.

While Google is on, the email sign-up and sign-in forms are hidden. To also refuse password sign-in on the server: Supabase > Authentication > Providers > Email, turn it off. Do this only after the admin and agency accounts work with Google.
To open email again: custom email first, turn the Email provider on, set `EMAIL_SIGNUP=1`, remove the hook.
To switch Google off: turn the Email provider back on, turn off "Allow new users to sign up", remove `GOOGLE_SIGNIN` and redeploy.

## Local testing
The owner's work laptop cannot reach the database, so local data is test data in memory and resets on restart.
- Test users (no Google): in one window set `$env:NODE_ENV="development"` and `$env:DEV_LOGIN="1"`, run `pnpm build`, then `pnpm --filter api start`; in another run `pnpm dev`. Pick `admin` to see admin screens.
- Google sign-in: in the root `.env` set `NODE_ENV=development`, `DEV_LOGIN=0`, empty `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `GOOGLE_SIGNIN=1`, `GOOGLE_CLIENT_ID`. Run `pnpm api:supabase` and `pnpm web:supabase` in two windows. Behind the proxy, the API window also needs `$env:NODE_USE_ENV_PROXY="1"`, `$env:HTTPS_PROXY="http://127.0.0.1:3128"` and `$env:NO_PROXY="localhost,127.0.0.1"`.
- These sign-ins use the live Supabase project, so a new Google account is a real user there. Live admin rights do not apply locally.
- Stop old servers (Ctrl+C) after changing `.env`, and before `pnpm e2e`.

## Database password
After resetting it in Supabase, put the new one in `DATABASE_URL` in Vercel project `fusio` (transaction pooler, port 6543) and redeploy. The live app cannot reach the database in between.

## Search engines (off until launch)
Public pages (home, discover, campaign, privacy, terms) ask not to be listed. All other pages always do.
To switch on, after the lawyer check: Vercel project `fusio-web`, set `SEARCH_INDEXING=1` and redeploy. Then add the site in Google Search Console (free) and submit `/sitemap.xml`. Switching off again does not remove pages already listed at once.
