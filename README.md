# Fusio

Node 22.18+ or 24, pnpm 10.

    pnpm install
    pnpm dev        # web :3000
    pnpm typecheck && pnpm test && pnpm build
    pnpm lint
    pnpm e2e        # builds, then browser tests (uses Microsoft Edge on Windows)

API (no watcher yet): `pnpm build`, then `pnpm --filter api start`; health at :4000/health.

### API with sample data (local only)

In a new PowerShell window, so these variables do not affect later web builds:

    $env:NODE_ENV = "development"
    $env:DEV_LOGIN = "1"
    pnpm --filter api start

Send `x-dev-user` as one of `priya`, `arun`, `meena` (creators), `owner`, `viewer` (same agency), `outsider` (another agency). Data resets on restart. Endpoints: `docs/07-data-model-and-api.md`.
### Screens with the API

Run the API (above, after `pnpm build`) in one window and `pnpm dev` in another. Pick the test user at the top of the screen. `/api/*` is forwarded to port 4000. Stop the API before `pnpm e2e`, which starts its own.

### API on Supabase (development database)
Needs a computer that can reach port 5432. In `.env`: the Supabase values (docs/13), `NODE_ENV=development`, `DEV_LOGIN=1`. Put `supabase-ca.crt` (Database settings, SSL) in the project folder.

    pnpm db:setup        # tables, plus sample data if the database is empty
    pnpm api:supabase    # stand-in login, changes are saved

Never use this on a database that holds real people's data.

### Live data on this computer
Same sign-in, API and database as production. Everything you do is real. `.env`: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `GOOGLE_SIGNIN`, `GOOGLE_CLIENT_ID` (as in the Vercel web project). Add `http://localhost:3000` to the Google client's authorised JavaScript origins.

    pnpm web:live    # open http://localhost:3000

`pnpm e2e` keeps its own throwaway data and never touches production.

### Sign in with Supabase (local)
`.env`: `NODE_ENV=development`, `DEV_LOGIN=0`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`. Leave `DATABASE_URL` empty to keep data in memory. Add users in Supabase under Authentication > Users. Two PowerShell windows:

    $env:NODE_USE_ENV_PROXY="1"; $env:HTTPS_PROXY="http://127.0.0.1:3128"; $env:NO_PROXY="localhost,127.0.0.1"   # only behind a proxy
    pnpm api:supabase

    pnpm web:supabase    # open http://localhost:3000/login

Environment: see `.env.example`. Deployment: Vercel, automatic from `main` (docs/13).
Source-of-truth rules: `docs/README.md`.
