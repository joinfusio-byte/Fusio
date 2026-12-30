# Play Store release (Trusted Web Activity) checklist

Checked on 31 December 2026. Google changes these rules often, so re-read the linked pages before submitting.
Nothing here has been built or tried. Only the creator app is listed; agency and admin stay as web apps.

## Decide first (owner)
- [ ] Web address. The Android app is tied to it, so choose a custom domain now if you want one (cost).
- [ ] Package name, for example `app.fusio.creator`. It cannot change after publishing.
- [ ] Play developer account type: personal or organisation. Registration is paid.
- [ ] Hosting plan. Check that the current Vercel and Supabase plans allow a public, commercial app.

## Web app, before packaging
- [ ] The live site has the UI reset deployed, and light and dark were checked on an Android phone.
- [ ] `https://YOUR-DOMAIN/manifest.webmanifest` opens and both icons load.
- [ ] Offline: with flight mode on, the offline page shows.
- [ ] Privacy and terms had the lawyer check.

## Build (PowerShell, in a new folder outside the repo)
```powershell
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://YOUR-DOMAIN/manifest.webmanifest
bubblewrap build
```
- [ ] Turn notification delegation on when asked, so web push uses the Android permission.
- [ ] Target API level is 36 or higher (required since 31 August 2026).
- [ ] Back up the signing key file and its passwords outside the repo. Never commit them.
- [ ] Behind a proxy, set `HTTPS_PROXY` first if downloads fail.

## Link the app to the site
- [ ] Upload the app bundle (`.aab`) to a test track.
- [ ] In Play Console, open App signing and copy the SHA-256 of the **app signing** key, and of the upload key for local installs.
- [ ] Add `apps/web/public/.well-known/assetlinks.json` with your values, then deploy:
```json
[{ "relation": ["delegate_permission/common.handle_all_urls"],
   "target": { "namespace": "android_app", "package_name": "YOUR.PACKAGE.NAME",
     "sha256_cert_fingerprints": ["APP-SIGNING-SHA256", "UPLOAD-SHA256"] } }]
```
- [ ] Install from the test track. No browser address bar should show. If it does, the fingerprint, package name or address is wrong.

## Play Console
- [ ] Store listing: name, short and full description, 512 px icon, 1024x500 feature graphic, phone screenshots.
- [ ] Privacy policy link: `https://YOUR-DOMAIN/privacy`.
- [ ] Data safety form, matching the privacy page (contact details, photos, messages, IP address).
- [ ] Account deletion link. Deleting works in the app on the profile page. Google also needs a web page where people can ask for deletion without the app, naming the app. The privacy page does not yet give an email route there; add one after the lawyer check.
- [ ] Content rating, target audience and ads declarations.
- [ ] User content: report and block exist in circles and campaign rooms; say who reviews reports and how fast.
- [ ] App access for reviewers: sign-in is Google only, so give a working test account and steps.
- [ ] Personal accounts created after 13 November 2023: closed test with at least 12 testers opted in for 14 days in a row before production access.

## Sources
- https://developer.chrome.com/docs/android/trusted-web-activity/quick-start
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/googleplay/android-developer/answer/13327111
