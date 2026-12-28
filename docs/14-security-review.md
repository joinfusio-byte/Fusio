# Security review (28 December 2026, code reading only, no penetration test)

## In place
- Sign-in tokens checked against Supabase public keys; stand-in login refuses to start in production.
- Roles and ownership checked in the API; row rules on reads for the main tables.
- Phone shown only to the selecting agency (not Viewers). Only verified agencies publish.
- Request validation; errors carry no stack traces; logs carry no query strings or tokens.
- Rate limit per minute: 60 writes and 600 reads per user or address. Security headers.

## Open before real users
- Rate limit is per process and in memory, so on Vercel each instance counts separately. Visitors who are not signed in may share one address behind the web app's proxy (not yet checked).
- No Content-Security-Policy.
- Report reasons are fixed text. Replies cannot be reported or removed.
- Blocking covers community posts and replies only; a blocked creator can still apply to campaigns. The UI kit's wider block flow is not built.
- No account deletion, data export, privacy notice or terms.
- Admins are added by hand in the database; no second factor is enforced for them.
- Backups and restore are not set up or tested.

## Update after deployment (28 December 2026)
- The app is public on vercel.app addresses. Database SSL is enforced.
- Not confirmed: public sign-ups off, Data API off, two-factor authentication on the service accounts.

## Update: account deletion, legal pages, CSP (28 December 2026)
- Account deletion, draft privacy notice and terms, and a Content-Security-Policy are in the code. This replaces those open items above.
- The policy still allows inline scripts and styles. A per-request nonce would be stricter.
- Deletion removes the sign-in with the database connection; not yet confirmed on Supabase.
- Still open: legal check, data export, backups, closing an agency.

## Check results
On 29 December 2026 the owner ran, on Windows: lint, typecheck, tests (35 passed), build and browser tests (119 passed, 5 skipped). Browser tests use a production build with sample sign-in, so the policy has not been checked against the live Supabase sign-in. Since then, tests were added for account deletion, reviews, portfolio and rates, and applicant filters and comparison. No automated test covers the Instagram and description fields. The follower limit is covered by an API test.

## Update 29 December 2026 (untested)
Write limits are shared through `rate_hits` (hashed keys); read limits are still per instance. Server errors are listed in Admin, without messages. `scripts/backup.ps1` takes a manual copy without password hashes; restore is not built or tested.

## Update: creator photos (29 December 2026, untested)
Private R2 bucket, token limited to that bucket. Upload links fix the size and content type. Agencies can report a photo and admins remove it (untested). Covers and logos, which visitors see, can be reported and removed (untested). Verified agencies can open any creator profile by id; ids are random and there is no list. Open: no content check before a photo shows, and a failed removal at account deletion only appears in the Admin error list.

## Update: script nonces (29 December 2026)
This replaces the inline-script note above. apps/web/proxy.ts gives each page a random nonce and script-src allows only those scripts and what they load. Inline styles are still allowed. Browser tests passed (142, 8 skipped) and it is live. The Console showed no errors on Profile after a photo removal; sign-in under the new policy was not confirmed.
