# Connect Instagram

Uses Meta's "Instagram API with Unified Login" (checked 31 December 2026; Meta does not let new apps use the older Instagram Login). Not tested against Meta. Recheck Meta's pages before setup.

## Owner steps (no Fusio cost; Meta reviews the app)
1. Create a Meta business portfolio, then a Meta app owned by it with the use case "Manage messaging & content on Instagram".
2. Under "API setup with Unified login", create a configuration with only `instagram_basic` and `instagram_manage_insights`. Meta's default adds messaging and ads permissions; remove them. If Meta will not let one go, stop and ask.
3. Set the redirect URL to `https://<web address>/profile/instagram/callback`.
4. Set in the Vercel API project (never in the repo): `META_APP_ID`, `META_APP_SECRET`, `META_LOGIN_CONFIG_ID`, `INSTAGRAM_REDIRECT_URI`, `INSTAGRAM_TOKEN_KEY`. Redeploy.
5. Test with your own Business or Creator account added as Instagram Tester.
6. Before other creators can connect: business verification and App Review (Advanced Access) and Live mode. Data deletion instructions URL: the privacy page.

Make the key: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

## What is shown
- Followers: Instagram's current count.
- Avg reel views: average of up to 12 recent reels.
- Engagement: likes plus comments per recent post (up to 12), divided by followers. Posts with hidden likes are left out.
- Numbers update on connect and on "Sync now". There is no background sync.

## Limits
- Creators need a Business or Creator account, and Meta's login asks for a business portfolio. This may put off small creators: try it with a few before relying on it.
- Meta's webhooks are not set up, because Fusio does not use them. App Review may still ask.
- Disconnect deletes the saved token. It does not remove the app inside Meta.
