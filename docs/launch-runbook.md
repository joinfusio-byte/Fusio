# Fusio launch runbook

Plain steps for the founder. Windows PowerShell 5.1: run commands one by one.
PowerShell 5.1 has no `&&`.

## Deploy order (every batch)

1. Extract the ZIP over the project folder, replace files.
2. Check only the intended files changed:

   ```powershell
   cd C:\Users\bxe1cob\Desktop\fusio
   git status
   git diff --stat
   ```

3. Verify locally, one by one. All must pass:

   ```powershell
   pnpm install
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```

4. **SQL before push.** If the batch has a file in `packages\db\supabase\`,
   open it, copy all of it, and run it in the Supabase SQL editor.
   Wait for success. Code pushed before its SQL breaks live pages
   (learned in Batch 2: My campaigns errored until the SQL ran).
5. Commit and push:

   ```powershell
   Remove-Item README-BATCH*.txt
   git add -A
   git commit -m "Batch N: short name"
   git push
   ```

6. Watch GitHub Actions: the `ci` run for the new commit must go green.
7. Live verify (read-only first): Home, Discover, My campaigns, Circles,
   Admin `/admin` Checks, plus the pages the batch changed.
   Check the eight step words on a My campaigns card:
   Applied, Shortlisted, Selected, Terms accepted, Draft approved,
   Posted, Verified, Paid.

## Rollback

- Code only problem: in Vercel, open the web project, Deployments,
  pick the last good deployment, Promote to Production. Do the same for
  the API project if it changed. Then fix forward in git; do not leave
  production on an old deployment without a matching commit plan.
- Migration caution: migrations are additive by design (new columns/tables),
  so old code keeps working on the new database shape. Never drop a column
  or table to roll back. If a migration itself failed halfway, stop,
  read the exact SQL editor error, and fix the remaining statements —
  do not re-run the whole file blindly (already-created columns will error).
- The `drizzle.__drizzle_migrations` record insert is part of each
  Supabase SQL copy; if it is missing, a future setup run retries the
  migration and fails on existing columns.

## Backup (ready when you choose)

Founder choice so far: no backup drill forced. The command is ready:

```powershell
.\scripts\backup.ps1
```

It saves a private JSON copy outside the repo in `%USERPROFILE%\fusio-backups`.
It holds personal data: keep it private, never commit it, never share the file.
Restore is manual: the JSON is a record copy for rebuilding rows, not a
one-click restore. Before any risky migration, run the backup first and
check the file size is not zero. Supabase Pro adds daily automatic backups;
the free tier has no automatic backups.

## Monitoring

- API health: `GET /health` returns `{"status":"ok"}`.
- Error alert: GitHub Actions workflow `alerts` runs hourly and calls
  `https://fusio-web.vercel.app/api/health/errors`; it fails (and GitHub
  emails) when server errors were recorded in the last 2 hours.
- Admin Logs tab shows recorded error events. Check it after each deploy.

## Launch checklist

- [ ] All accounts under the master Gmail: GitHub, Vercel (web + api),
      Supabase, Cloudflare R2, Google, Meta/Instagram, domain.
      Two-factor + recovery on the master Gmail.
- [ ] Vercel plan decision: Hobby is non-commercial; commercial launch
      needs Pro.
- [ ] Supabase plan decision: Pro for daily backups before real users.
- [ ] Domain connected and HTTPS working; PR invite links use the real domain.
- [ ] Admin Options: cities Coimbatore, Tirupur, Salem, Erode, Chennai and
      categories present (optional SQL: `packages\db\supabase\launch-options.sql`).
- [ ] Circles seeded: a few city/interest circles, not dozens.
- [ ] First campaign posted by an approved brand/agency, apply flow tested
      with a real creator account, Instagram verified before Selected.
- [ ] Proof upload tested once (R2 settings present in production).
- [ ] Hourly alerts workflow enabled and one manual run green.
