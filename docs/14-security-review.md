# Security review (updated 30 December 2026)

Based on reading the code. No penetration test has been done.

## In place
- Sign-in by Google only. Tokens are checked against Supabase public keys. The stand-in login refuses to start in production.
- Roles and ownership are checked in the API, with row rules on reads for the main tables.
- Phone numbers show only to the selecting agency (not Viewers). Only verified agencies publish.
- Request validation. Errors carry no stack traces. Logs carry no query strings or tokens.
- Content-Security-Policy with a nonce for scripts. Inline styles are still allowed.
- Limit of 60 writes and 600 reads a minute. Writes are counted in the database, shared by all instances, with hashed keys.
- Account deletion, data export, report and remove, suspension, take-down.

## Open
- Visitor read limit: not yet known whether the API sees each signed-out visitor's address or the web app's. Check: open `https://fusio-web.vercel.app/api/health/address` and `https://fusio-two.vercel.app/health/address` on the same phone and network. Same address: visitors are counted apart. Different: they share a count and this needs a fix.
- Link previews and the sitemap are fetched by the web server itself, so they share its address.
- Read limits are counted per API instance, in memory.
- Admins are added by hand in the database, with no second factor enforced by the app.
- Uploaded images show before any content check.
- Blocking covers community posts and replies only. A blocked creator can still apply to campaigns.
- Backups and restore are not set up or tested.
- Two-factor authentication on the service accounts and Data API off are not confirmed.
