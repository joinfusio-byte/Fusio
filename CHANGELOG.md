# Changelog

## 2 January 2027 - fixes from Muse's UI test
- Creator/PR switch works from PR screens; no longer squashed in the account menu.
- Test barter text uses the rupee sign (seed file and fix-barter-rupee.sql).
- Type-check and lint passed; tests not run.

## 2 January 2027 - fix web build
- Account type clash that failed the Vercel build. Type-check, lint and web build passed; tests not run.

## 2 January 2027 - search, form errors, formats, business apply
- Header search becomes a button where the mode switch would squeeze it.
- Form errors name the field; server field errors use the form's labels.
- One date format and one money format (apps/web/lib/format.ts).
- Business accounts no longer see the apply sheet.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - silent save, shortlist message, header
- Campaign form says why it did not save.
- PR shortlist shows "Creator added."
- Desktop header: logo no longer overlapped; PR mode pill hidden where the mode switch shows.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - fixes from the retest
- Admin: View proof on the Agencies list, so proof can be opened after approval.
- Assign to agency starts empty instead of picking the first agency.
- Campaign success message shows after the list has refreshed.
- Clearer message when a PR shortlist username is not found.
- Not built, type-checked, linted or tested.

## 2 January 2027 - fixes from the first live test
- Signing in on /admin/login now opens Admin.
- PR shortlists: add a creator by verified Instagram username instead of an account ID nobody could see.
- Business menu shows Finance, Growth and Team only once the business type is known.
- New fix-test-businesses.sql for the test accounts; test plan expectations corrected.
- The app changes are not built, type-checked, linted or tested.

## 2 January 2027 - test plan and account check
- New docs/TEST-PLAN.md (live test cases for every login) and check-accounts.sql (read only).
- sample-fill.sql and sample-seed.sql: campaign visit, submit and post-by dates are now in order; re-running sample-fill.sql repairs earlier rows.
- SQL tried on a throwaway local database only, not on Supabase. No app code changed.

## 2 January 2027 - fill test profiles
- New sample-fill.sql fills blank fields only. Not run or tested.

## 2 January 2027 - realistic test data
- New sample-seed.sql; dummy-remove.sql also removes work done on seeded campaigns.
- Not run or tested.

## 2 January 2027 - phone home page and city wording
- Shorter hero and tighter campaign cards on phone; compact cards show the barter item when set.
- Lower business card has one button that goes to "Join or log in".
- Docs no longer limit Fusio to Coimbatore.
- Not built, viewed or tested.

## 2 January 2027 - not only Coimbatore
- Home hero now says "near you"; CLAUDE.md updated.
- Not built, viewed or tested.

## 2 January 2027 - Google button
- Home panel: a fix for the cut-off Google button (not reproduced).
- Not built, viewed or tested.

## 2 January 2027 - phone bar: expanding pill
- Only the open tab shows its label; other tabs are icons with the label kept for screen readers.
- Business "New" keeps its round button. Signed-out visitors still have no bar.
- Not built, viewed or tested.

## 2 January 2027 - selected rows darken on hover
- All three selected role rows darken on hover, as the owner wants.
- Not built, viewed or tested.

## 2 January 2027 - same hover on every selected role
- The selected creator row no longer darkens on hover; all three rows behave alike.
- Not built, viewed or tested.

## 2 January 2027 - home role panel states
- Fixed: hovering the selected creator row made its text unreadable.
- The selected row shows a tick instead of arrows; hovered icons stay visible; Google sits closer to the rows.
- On the home page the header's Join Fusio highlights the panel instead of opening another page.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - sign in on the home page
- Picking creator, brand or agency shows the Google button in the same panel. /login and /signup stay for other links.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - role choices replace the map
- Visitor home: creator, brand and agency choices beside the headline; map, Join Fusio button and business link removed from the hero.
- The sign-in card's line follows the chosen role.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - role asked before Google
- The sign-in card asks Creator, Brand or Agency first, then shows the Google button.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - one sign-in card
- While Google is the only sign-in, Log in and Join Fusio open the same card. A role picked on the home page still carries through.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - new visitor home and log-in
- Visitor home: headline, Browse campaigns, Join Fusio and a business link; map on desktop only; three compact campaigns with no Save; role rows, trust rows and city and topic links removed.
- Log-in: one centred card without the side panel or role question. New accounts choose a role on /welcome.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - sign-in and sign-up layout
- Desktop: the side panel and the card are the same height and sit in the middle of the screen.
- The side panel's payment line now reads correctly for brands and agencies too.
- Not built, viewed or tested.

## 2 January 2027 - campaign card names and visitor saved list
- Campaign cards: the business name and place stay on one line each and end in "..." when too long, so the verified tick stays by the name and pay figures line up. Replaces the two-line names from the entry below. The full text stays in the page for screen readers and shows on mouse hover.
- Visitors no longer call `/api/me/saved`; the saved list is asked for only when someone is signed in.
- Visitor home redesign: mock-up only, waiting for the owner's OK. No home page code changed.
- Not built, type-checked, linted, viewed or tested.

## 2 January 2027 - creator screen fixes from the owner's screenshots
- Header: page text no longer shows through it (the build was dropping the blur).
- Apply sheet: the rupee sign no longer covers the quote, fields have space between them, the title stays in view where there is room, and the Windows scrollbar stays inside the rounded corners.
- Campaign page: facts, Share and Save appear once on desktop, city is not repeated, ticks are spaced, and seeded campaigns show the Dummy badge here and on the apply sheet.
- Progress bars use our plum, not the browser's green. Closed filter and card sections show a chevron.
- Share sheet has a close button and shows the start of the link. The menu lists Profile once.
- Home shortcuts stack on desktop, long business names take two lines, and the profile save row no longer sits on a grey strip.
- Invoice printing leaves out the browser's date and web address, and the saved file is named after the invoice.
- Accessibility: focused fields scroll clear of the header and bottom bars, quote hints are read out, icon-only status marks have roles, and small text links have larger press areas.
- Build, type-check and lint passed. Screens viewed in a local browser with sample data. Unit and browser tests not run.

## 2 January 2027 - phone admin list test
- The test now picks the Campaigns switch exactly, not the phone search button too. No app changes. Not run.

## 2 January 2027 - blocked list and phone filter tests
- Updated the blocked-list test and the phone Discover filter test to the rebuilt screens. No app changes. Not run.

## 2 January 2027 - browser test fixes
- Publishing, pausing, resuming and closing a campaign show a confirmation again.
- The community page announces one status message instead of two nested ones.
- The browser imports the step rules from `@fusio/types/steps`, so zod no longer trips the Content-Security-Policy.
- Browser tests updated to the rebuilt screens (search on Discover, button names, card focus ring). Not run.

## 2 January 2027 - live run, focus ring
- `pnpm web:live` finds the office proxy by itself and its forwarder moved to port 4100, so `pnpm e2e` can run beside it.
- The page and the bottom sheet keep a visible focus ring (fixes the failing UI accessibility test).
- The Next.js development badge no longer covers the phone tab bar.
- Untested.

## 2 January 2027 - sign-in restores
- Restored the short-desktop sign-up layout and the Google loading placeholder. Not viewed.

## 2 January 2027 - checks
- Web and UI type-check and lint passed. No code changes.

## 2 January 2027 - sign-in home link
- The logo link is back on desktop sign-in pages. Untested.

## 2 January 2027 - tests, offline page, privacy
- Browser tests updated. Offline page text colour matches the tokens (cache offline-v3). Privacy no longer mentions a theme choice. Not run.

## 2 January 2027 - browser tests
- Updated stale steps in the agency, journey, community and invoice tests. Not run.

## 2 January 2027 - CSS cleanup
- Removed the old screen fallback and .msg rules; loading, error, gate and onboarding states keep gutters. Untested.

## 2 January 2027 - admin, legal and brand pages
- Rebuilt on the shared primitives. No logic or URL changes. Untested.

## 2 January 2027 - sign-in screens
- Sign-in, sign-up, password, welcome and invite screens rebuilt on the new primitives. The drawn map is gone. No logic or URL changes. Untested.

## 2027-01-02 - Redesign: PR mode and invited PR sheets

- Rebuilt on the shared primitives: all PR mode screens, the invited sheet list, the invited sheet (creator and agency sides) and the admin PR request queue. No API or SQL change.
- Number and date fields, and the Circle picker, now use the themed controls. Two choices have shorter labels ("On Fusio" / "Outside (WhatsApp)", "Brand pays" / "Creator pays"). Removing an invited PR, turning it off, removing a row and closing a Circle campaign still ask first.
- Removed three unused style files (`features/business/business.css`, `features/business/screens.css`, `features/pr-role/pr-role.css`).
- Type-check and lint of web and UI pass. Not tested, built or viewed in a browser.

## 2027-01-02 - Handoff rule

- Added an owner's rule: every delivery ends with the next session prompt. Docs only.

## 2027-01-02 - Redesign: creator consents and business screens

- Rebuilt on the shared primitives: PR consent requests; campaign form, applicants, deliverables, finance, growth, team, profile, notifications, and the creator profile agencies see. No API or SQL change.
- Applicants: on phone and tablet the filters open in a bottom sheet. Campaign form: the preview is now the real creator card. Finance: monthly profit is one row per month instead of upright bars, and cancelling an invoice now asks first.
- Removed unused styles and two unused files (`app/(app)/p8/card.tsx`, `features/business/campaign.css`). Small fixes: avatar initials skip brackets; Select and date fields are styled on the new pages.
- Two browser test selectors updated to match. Type-check and lint of web and UI pass. Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: media kit, invoices, settings

- Also the public media kit and Instagram return screens. No API or SQL change.
- Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: profile edit and account

- Restyled the edit form, photo, top card and account section; checklist layout kept. The shared checklist styles also change onboarding. No API or SQL change.
- Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: profile preview and Work Passport

- Preview, creator card, view tabs, Work Passport and the profile-needed screen use shared primitives. No API or SQL change.
- Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: circles and campaign rooms

- Rebuilt on the shared page, cards, tabs and badges, including the agency rooms screen and consent status pills. No API or SQL change.
- Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: campaign detail and apply

- Rebuilt on the shared cards, buttons, badges, fields and sheet. No API or SQL change.
- Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: creator Home and Discover

- Home: added the missing layout CSS for its new markup. Discover: rebuilt on the shared page, header, button and empty state. No API or SQL change.
- Not tested, built or viewed in a browser.

## 2027-01-02 - Redesign: old screens restyled, Work and business pipeline rebuilt

- Fixed: the new app frame dropped the `.shell` class, so styles of screens not yet rebuilt stopped applying. Their CSS now targets `.app`.
- Gutters and message styles for screens without `.page`; Share and Discover filter sheets styled again.
- Rebuilt on the new primitives: My campaigns, Saved, Deliverables, Notifications, business Home and Campaigns. Summary chips are now one sentence under the title; Shortlisted work shows on the 8-step thread.
- Static accessibility test updated to the violet focus ring. No API or SQL change.
- Type-check and lint of web and UI pass. Not tested, built or viewed in a browser.

## 2027-01-01 — Matching bottom bar icons

- One icon style for all five tabs; only the highlighted tab shows its name; Search stays centred. Not tested.

## 2027-01-01 — Bottom bar polish and tab slides

- Labels always shown, sliding highlight, raised centre Search button, paired left/right page slide between tabs. Not tested.

## 2027-01-01 — Phone entry screen and Google button

- Phone visitors see one entry screen; the full homepage stays on larger screens.
- Google button draws only once visible and is no longer clipped. Shared campaign links return after sign-in. Not tested.

## 2027-01-01 — Visitor access on phones and bar order

- Decision: no bottom bar for visitors; phone visitors sign in before browsing campaigns and circles (screen-level gate, not API security).
- Signed-in bar: Home first, Search in the centre, account last. Replaces the Home-in-centre rule. Not tested.

## 2027-01-01 — Public homepage rebuild

- Hero, trust strip, open campaigns (real only), role-tab steps, reviews and founder (hidden until filled), FAQ, one final button.
- Removed dummy briefs, long text and guide blocks. Not tested.

## 2027-01-01 — Section padding and dark panel fix

- A shared rule stripped padding and borders from classed sections; it now only resets unstyled ones.
- Landing final call-to-action heading is readable; visitor phone header is solid. Not tested.

## 2027-01-01 — Bottom nav and role Home screens

- Phone bar is the same shape for every role, Home in the centre. PR gains Home; admin last tab is Options.
- Creator, business, PR and admin Home share stats and shortcuts; desktop uses a side column.
- New PR Home at /pr-mode. Admin tabs now follow the URL.
- Not tested or built.

## 2027-01-01 - Phone header and bottom bar in the Ulaa style

- Under 768px the header is the logo and a menu button (search, notifications, the Creator/PR switch and every screen are in the menu). Visitors keep their header.
- Under 1024px a floating five-tab pill replaces the notched bar and centre action sheet: Home in the centre, Account last, icon only except the open tab, hides on scroll down.
- Ulaa structure in Fusio colours: the menu is a plain-row sheet with one main button; cards are 16px with a soft shadow; campaign covers carry the pay type as a badge.
- Phone page movement as in Ulaa: tab changes slide, other screens fade and rise, swipe moves between tabs (not on pages with fields), and account screens have no footer.
- Discover no longer has Discover / Mine / Saved tabs (they jumped to another page). Saved sits under the bottom tab, renamed from Deals to Mine.

## 2027-01-01 - Creator Home action-first, Discover chips, Circles segments (Dusty Lilac design)

- Creator Home: work waiting on the creator ("Needs your action" blush rows, one CTA each) now sits directly under the greeting, above the profile next step and new deals, on phone and desktop. The duplicate "Send your content" next-step card and repeated Closing-this-week cards under Recommended are gone; dead search/filter state and the unused options fetch were removed (Home curates, Discover searches). No number tiles and no invented stats: only the real in-progress application count shows.
- Discover: quick chips (All, live categories only, Paid only when both pay types exist, Closing soon) share the same filter state as the panel/sheet; zero-count Paid/Barter count chips hide; the removable-filter row no longer repeats chip filters. Title is now "Discover" instead of repeating Home's headline.
- Circles: All circles / My circles segment (shown only when the creator has joined one), Joined (sage) and Approval pending (gold) pills, one dark CTA per card, inline tile styles moved to CSS. Circle page states that circle-only PR briefs never appear on Discover and renders no empty campaign heading; no permission, consent or API logic changed.
- Palette tokens aligned to the Dusty Lilac design specs in `packages/ui/src/tokens.css` (plum ink text, lilac/mist/blush/sage/gold, plum-tinted shadows), so mobile and desktop share one colour language. There is no "How it works" nav item or section in the web app.

## 2027-01-01 - Approved-PR role backend (no web UI yet; run supabase/0051.sql first)

- A creator can request PR access on the same login (justification, agencies worked with, WhatsApp); an admin approves or rejects with a reason.
- An approved PR posts campaigns only inside a circle they belong to. PR campaigns are never public and never appear in Discover/home/search; only circle members (and the PR) can see and apply, and the PR can apply to their own campaign.
- PR shortlists go to an agency on Fusio (owner/admins notified) or to an outside agency by CSV/WhatsApp. A creator's payment details are shared only after that creator approves consent for that shortlist and supplies the details; commission payer (creator/brand) and bps/flat amount are recorded with a summary.
- Legacy agency-invited PR sheet (`pr_assignments`/`pr_rows`) is unchanged and keeps working.

## 2026-12-31 - Settings page and UI audit batch C (not checked on the live site)

- New Settings page (/settings, and /agency/settings for businesses): account, phone alerts where supported, privacy, Instagram status, help and legal, log out, delete account with a typed confirmation. Linked from the account sheet and the profile's Account and privacy panel. No API or database change.
- Narrow campaign cards name the current step and show "Step X of Y".
- Log in is a lilac pill; shorter terms line on the sign-in page; brand sign-up heading breaks by phrase.
- Saved, Deliverables and Notifications empty states all offer "Browse campaigns".
- Invoices with none yet shows an empty state; Create invoice opens the form.

## 2026-12-31 - UI audit batch B (not checked on the live site)

- Landing: How it works is three equal cards on wide screens; the footer links span the page with less space below.
- Sign in and sign up: the card is centred against the left column on desktop.
- Home: shorter next-step card; the empty campaigns box has an icon and a primary button.
- My campaigns: larger title and step names (narrow cards name only the current step); brand name not repeated; "Payment terms" and "Your quote" labels.
- Account sheet: lilac, with icons and chevrons. The + sheet has equal neutral rows.
- Profile preview lists each blank section with Add; a media kit that is off shows a sample.
- Circles: search, outline Join, and a friendlier line when a circle has no members.
- Desktop section headings are uppercase only in the sidebar.

## 2026-12-31 - UI audit batch A

- Withdraw dialog stays closed until pressed; backdrop, Cancel and Escape close it; destructive Confirm is red.
- Page changes fade out before the next screen fades in.
- Google button shows "Continue with Google" until Google has drawn.
- More room above the bottom bar; the bar hides behind the account sheet.
- Discover keeps search and filters when nothing is open, with one next step.
- The header avatar uses the display name initial and the profile colour.

## 2026-12-31 - Quieter Home (not built or tested)

- Removed the three number tiles. Applications in progress show as one link under the headline, only when there are any.
- The side column appears only when there is a next step; otherwise campaigns use the full width.
- "No open campaigns yet" is in normal case.

## 2026-12-31 - Stable Home side column (not built or tested)

- Number tiles sit above the next-step card, so nothing moves when the card goes away.
- The empty campaigns box links to Circles.

## 2026-12-31 - Progress bars follow the palette (not built or tested)

- One shared style for every progress bar, replacing the browser's green and grey.

## 2026-12-31 - Page transitions across the app (not built or tested)

- Internal links cross-fade with the View Transitions API (0.25s, screen held at most 0.6s). Header, sidebar and bottom bar stay still.
- Off for reduced motion. Back, forward and navigation from code are unchanged. Replaces the profile-tab-only handling.

## 2026-12-31 - Faster Edit and Preview switch (not built or tested)

- Profile screens show the last loaded data at once and refresh quietly.
- Fade shortened to 0.25s; the screen is held for at most 0.6s.

## 2026-12-31 - Smooth Edit and Preview switch (not built or tested)

- View Transitions API: the old screen stays until the new one is ready, then a 0.5s cross-fade and a sliding tab. Off for reduced motion; unsupported browsers switch as before.

## 2026-12-31 - About step needs real content (not built or tested)

- "About and portfolio" is done only with About you and at least one portfolio link. Languages alone no longer counts.
- Preview lists every empty card item, including portfolio and engagement rate.

## 2026-12-31 - Quieter colour on setup and profile (not built or tested)

- Removed the tinted panel headers, account colour blocks, coloured tags and extra status badges.
- Kept icon tiles, stat tiles, a sage tick and one blush "Next step" badge. Thin progress line, no card shadows.

## 2026-12-31 - Full pastel palette on setup and profile (not built or tested)

- Status badges: sage done, blush next, tan open. Sage ticks.
- Desktop panel headers take their section colour. Niche, area and handle are coloured tags.
- Only tokens from `tokens.css`; no new colours.

## 2026-12-31 - Account and privacy panel (not built or tested)

- Two stacked blocks (sky, blush) with normal-height buttons, replacing the stretched two-column cards.

## 2026-12-31 - Desktop profile uses the onboarding layout (not built or tested)

- Edit and Preview: top card, tabs and steps in a 320px left column, one panel on the right.
- Removed the side live preview (the Preview tab shows it). Delete `profile/rail.tsx`.
- Save is a plain footer inside the panel.

## 2026-12-31 - Tidier agency card (not built or tested)

- Photo beside the name, less padding, empty number tiles hidden.
- Preview lists what is still missing from the card.

## 2026-12-31 - Preview matches Edit (not built or tested)

- Preview has the same top card and tabs as Edit.
- Removed the second Edit button and the repeated completion line. Copy profile link is below the card.

## 2026-12-31 - Lighter profile on phones (not built or tested)

- Shorter top card, full-width Edit and Preview tabs, tighter rows, no duplicate next-step button.
- Finished rows say "Done".

## 2026-12-31 - Same steps on onboarding and profile (not built or tested)

- Both screens use the order Basics, Instagram, About, Rates, and tick a step by the same rule.
- Progress is the four steps (25% each) on onboarding, profile, preview and home.
- The profile next-step button follows the first unfinished step.
- Save stays visible on the desktop profile screen.

## 2026-12-31 - Profile matches onboarding (not built or tested)

- Closed rows with a chevron, one open at a time. The shared section marker is now a chevron, not plus and minus.
- Instagram connect and verification are inside Instagram and reach. Account and privacy is the last row.
- Removed Your tools (in the account menu) and the privacy note.
- Desktop: compact header, section list, panel and preview side by side.

## 2026-12-31 - Profile visual fixes (not built or tested)

- Camera badge no longer clipped. Preview card band and stat labels fixed.
- Desktop: tools in three columns, shorter buttons, no stray section line.
- Save floats only when there are changes.

## 2026-12-31 - Profile screen cleanup (not built or tested)

- Fixed the clipped "Profile complete" block.
- One next-step button instead of six.
- Removed the Applications, Deliverables, Saved and Notifications tiles. They are in the account menu or the bell.
- Desktop: section list beside the chosen section. Phones keep the stacked sections.

## 2026-12-31 - Onboarding desktop layout (not built or tested)

- Desktop only: step list on the left, the chosen step's fields in a two-column panel on the right. Phones are unchanged.

## 2026-12-31 - One menu under the avatar (not built or tested)

- Removed the hamburger button. Its screens are now in the account menu under the avatar.
- The menu hides links already on screen (bottom bar, header, sidebar, bell).

## 2026-12-31 - Onboarding: checklist layout (not built or tested)

- Creator onboarding is now a checklist: progress card and four closed step cards, one open at a time, with the next step highlighted.
- Desktop: heading and progress on the left, steps on the right. The profile preview card is removed.
- Progress now counts completed steps out of four.

## 2026-12-31 - UI review: login, sign-in gate, onboarding

- Onboarding: fixed broken section headers, double card, see-through save bar, repeated logo and side padding.
- Login on phones: removed the outer card.
- Home, Onboarding, Deals, My campaigns, Saved, Deliverables, Notifications and Profile on phones: one 16px side gutter, lined up with the header.
- Onboarding on phones: the hint above Save is hidden so it covers less of the form.
- Docs: older desktop sidebar wording now matches the decision (creators use the top header).
- Sign-in gate: narrower on desktop, no outer card on phones.

## Sign-up matches Google-only sign-in (not built or tested)
- The email sign-up form is hidden while Google is on, as decided on 30 December. EMAIL_SIGNUP=1 brings it back.
- Log-in always offers "Create account". Landing and brand buttons go to sign-up.

## Free badge wording (not built or tested)
- Sign-up says "Free for everyone" for creators, brands and agencies.

## Shorter sign-up form (not built or tested)
- On short desktop screens the badge and intro line are hidden, the heading is one line and spacing is tighter.

## Sign-up and sign-in page (not built or tested)
- The side panel no longer stretches the map to the form height.
- The Fusio logo goes to the home page, and the name field has a person icon.

## Discover for visitors and empty list (not built or tested)
- "No open campaigns yet" when nothing is open, without counts, search or filters; visitors get "Get started".
- Mine and Saved tabs show only when signed in. The filter button shows only on phones.

## Landing page fixes (not built or tested)
- "Pay shown upfront", "Pick your side to get started", and matching role names.
- Header line matches the content width; removed the line under the hero.

## Visitor header (not built or tested)
- Visitors see the same header links everywhere: Campaigns, For creators, For brands, For agencies, How it works, Fees, with Log in and Get started. Signed-in header unchanged.

## Home and footer tidy (not built or tested)
- Home says "No open campaigns yet" when nothing is open, without "View all".
- Signed-in creators without a profile see a "Complete your profile" card.
- Signed-in footer: Contact, Fees, Privacy, Terms. The intro line is for visitors only.
- Desktop header line matches the content width; the footer stays at the bottom.

## Shorter desktop header (not built or tested)
- Creator header now has Home, Discover, My campaigns and Circles. Saved and Deliverables moved to the avatar menu; Profile was already there.

## Theme leftovers removed (not built)
- Deleted the unused theme-choice.tsx (it broke the type check) and the unused packages/ui/src/shell.tsx.

## CSS build fix (not built)
- Removed a stray `:root` before the touch-screen media rule in components.css, which stopped the build.

## Icon sizes and pastel tiles (not built or tested)
- Phosphor regular: tile icons 19px, field icons 17px, navigation 21-22px.
- Pastel tiles rotate lilac, blush, sky, sage, tan.
- Muted and status text on pastel backgrounds now uses the main text colour (contrast).
- No layout, logic, route, copy, API or SQL change.

## Colour lock (not built or tested)
- Locked light palette only; dark theme and theme choice removed; old colour names replaced.

## UI reset 6c (untested)
- Desktop login and other sign-in screens are centred like the landing page. Removed the second outline around the Google button.

## UI reset 6b (untested)
- `pnpm web:live` runs the local web app against the live API and database.
- The phone bottom bar no longer shows on desktop. The header search box is wider.

## UI reset 6 (untested)
- Desktop creator and visitor pages now use a top header like the landing page, centred at 1200px, without the sidebar. Business, PR, admin and phone layouts are unchanged.

## UI reset 5c-7 (owner reports passing)
- Removed the old AppShell navigation, which only the deleted /ui-kit page used.
- Removed outdated notes from docs/HANDOFF.md.
- No API or SQL change.

## UI reset 5c-6 (owner reports passing)
- Icons are now Phosphor; lucide-react is removed. Run pnpm install.
- Deleted the ui-kit/ reference folder and its mentions in CLAUDE.md and other docs.
- No API or SQL change.

## UI reset 5c-5 (owner reports passing)
- Removed the /ui-kit route and the sample campaign data.
- The three word addresses for campaigns (such as /campaigns/salon-makeover) are unchanged.
- No API or SQL change.

## UI reset 5c-4 (owner reports passing)
- PR sheet: the result message now appears after the sheet reloads, and adding a creator no longer wipes an Instagram ID typed in the meantime.
- Profile: fixed text in the Instagram card is no longer announced as a status message, so it does not compete with "Profile saved."
- No API or SQL change.

## UI reset 5c-3 (not run)
- Dark: removed old cobalt overrides that made buttons, badges and links hard to read.
- Campaign Apply button and badges no longer use a colour variable that did not exist. Campaign label on Applicants is readable.
- Browser tests updated for the Area label, comparison table, admin Users menu and skip link. No logic, API or SQL change.

## UI reset 5c-2
- Fixed the build: wrong path to pr.css in the PR sheet.

## UI reset 5c-1
- Added docs/20-play-store-twa.md; updated the docs index, handoff and design docs. Documentation only.

## UI reset 5b-2 (not run)
- Performance: card covers, logos, applicant photos and report images load only when needed; the UI package is marked so unused components can be left out of the bundle.
- Category chips on Create campaign are now 48px. No logic, API or SQL change.

## UI reset 5b-1 (not run)
- Accessibility: skip link, clearer focus and field borders, status colours readable in Dark, 48px targets on chips, theme, vote, sign-in and close controls.
- Styles and markup only. No logic, API or SQL change.

## UI reset 5a (not run)
- New Lilac Peach icons and F mark; manifest, offline page and browser bar colours updated.
- Offline page cache renamed so installed apps fetch the new page.

## UI reset 4d-7 (not run)
- kit.css removed. Its remaining rules moved unchanged to packages/ui/src/components.css.

## UI reset 4d-6 (not run)
- Form control and feedback rules moved from kit.css to packages/ui (controls.css, feedback.css).

## UI reset 4d-5 (not run)
- Dead rules removed from kit.css (95 KB to 39 KB). Live rules are unchanged apart from dropped comments.

## UI reset 4d-4 (not run)
- ds.css and chrome.css removed. Live rules moved to packages/ui/src/base.css; dead rules dropped.
- The public homepage now loads the same base file as the app.

## UI reset 4d-3 (not run)
- p4.css removed: live rules moved to features/campaigns; dead old-navigation rules dropped.
- pr.css moved to features/pr. Campaign cards no longer tint the whole body by category.

## UI reset 4d-2 (not run)
- Sign in, sign up, password, welcome and invite screens rebuilt in features/auth, one centred column using tokens.css.
- App navigation is hidden on these screens. auth.css, p3.css, p3.tsx and auth-shell.tsx removed.
- No SQL, no API change.

## UI reset 4d-1 (not run)
- Routes moved into (creator), (business), (pr), (admin), (auth) and (public) groups under app/(app). URLs unchanged.
- Each group has its own loading and error file.
- Old CSS stays until the screens using it are rebuilt (4d-2 onward).

## UI reset 4c-2 (not run)
- New layouts for Create campaign, registration, applicants, creator view, deliverables review, team and PR home.
- Applicants compare side by side in a table; deliverables are grouped by what to do next.
- No SQL, no API change.

## UI reset 4c-1 (not run)
- New layouts for Profile, preview, Work Passport, media kit and invoices, with one shared table.
- Account menu, search (press /) and bell rebuilt in features/shell. Unused old navigation files removed.
- No SQL, no API change.

## UI reset 4b (not run)
- New public homepage, brand page, terms and privacy in features/public. Magic UI border beam and blur fade on the homepage only.
- Rebuilt onboarding, admin, circle and campaign room screens.
- City names removed from interface copy. A campaign without a city now shows only its area. Example campaigns removed from the homepage, brand page and sign-in.
- No SQL, no API change.

## UI reset, batch 4a (not run)
- Sign-in pages use theme tokens; Circles and Campaign rooms share two tabs; new 404. No logic, API or SQL change.

## UI reset, batch 3b (not run)
- Remaining Brand/Agency/PR screens restyled; publish bar stays in view. No logic, API or SQL change.

## UI reset, batch 3a (not run)
- Brand/Agency dashboard rebuilt; new `/agency/campaigns` and `/agency/me`; PR sheet restyled. No API or SQL change.

## UI reset, batch 2d (not run)
- Profile, Passport, Media kit, Invoices, header controls and skeletons restyled; invoice print hides the new navigation. No logic, API or SQL change.

## UI reset, batch 2c (not run)
- Campaign and apply restyled: floating apply bar above the phone menu, bottom sheet. Discover layout restyled. No logic, API or SQL change.

## UI reset, batch 2b (not run)
- Home rebuilt, new campaign card in `features/campaigns`, Discover views renamed. No API or SQL change.

## UI reset, batch 2a (not run)
- My campaigns, Saved, Deliverables and Updates restyled through `features/work`; status logic moved to `lib/work-status.ts`. No API or SQL change.

## UI reset, batch 1 (not run)
- Lilac Peach tokens, new phone and desktop navigation in `features/shell`, pill primitives. Screen bodies not yet rebuilt. No API or SQL change.


## Redesign v4 (not run in the app)
- One new theme, `app/(app)/ds.css`, replaces look.css, pop.css and fusio.css: new light and dark colours, hero headers, pill buttons, cards, header and floating bar.
- Rebuilt campaign card, Discover header with Browse / Applied / Saved, Profile header and list rows, phone header with the screen name.
- No SQL, no API change.


## Phone design (not run)
- Grouped full-screen menu on phones (shadcn/ui sheet), labelled floating pill bar, pastel cards, light and bold headlines.
- Home shortcuts to content, passport, media kit and invoices; a one-off border light and count-up (from Magic UI).
- New dependency: @radix-ui/react-dialog. Run pnpm install and commit pnpm-lock.yaml. No SQL.

## Unslop redesign (not run)
- Grey neutral colours in place of violet-tinted ones, in light and dark.
- Type sizes, weights, spacing, corners, motion and icon stroke reset across all screens and the HTML UI kit.
- Removed the small labels above headings and the time-of-day greeting.
- CLAUDE.md now follows the unslop rules; the skill is in .claude/skills/unslop.
- No SQL, no API change.

## Unslop polish pass (not run)
- Solid colours in place of gradients (buttons, banner, logo mark, avatars); neutral primary shadow; removed decorative circles on initial covers.
- Labels in sentence case without wide tracking; weights 800 and 900 lowered to 700; named transitions instead of "all".
- Better white text contrast on green and amber avatars; dark text on peach.
- Plain hyphens in interface copy; no periods on the two "joined" headings.
- Instagram: a saved token that cannot be decrypted now asks the creator to reconnect instead of failing with a server error.
- No SQL.

## Creator layout decision (documents only)
- No left sidebar for creators; the top header stays.

## Batch 2 - Connect Instagram (not run)
- Official Meta login: connect, Sync now, disconnect. Followers, reel views and engagement are labelled "Synced from Instagram" with the sync time, and fill the media kit.
- Without the five settings, creators see "Not switched on yet" and self-reported numbers; admins see what is missing under Options.
- Run packages/db/supabase/0047.sql before deploying. Added docs/19-instagram.md and packages/db/test/instagram.test.js.

## Soft Pop polish, second pass (not run)
- Soft page background in light, soft ink surfaces in dark, 24px cards, light and bold headlines.
- Theme: Light, Dark or System in the account menu, Profile and the phone action sheet (agency and visitor). System follows the device while open.
- Dark mode added to sign-in, onboarding, register, join, brand and campaign-creation screens, which were light only.
- Agency dashboard shows one next step (applicants, content, then payments).
- No SQL, no API change. Creator top header kept.

## Repository tidy (documents only)
- Proposals moved to docs/proposals/, old handoff notes to docs/archive/, MANIFEST.md is now a repository map.
- Removed leftovers: backup-page3, install-page3.mjs, recolour-kit.mjs, git-status.txt.

## Readiness pass (not run)
- Privacy notice and terms drafts now cover Work Passport, media kit, invoices, circles and PR shortlists. Still not checked by a lawyer.
- A PR account has "Your shortlists" in the account menu on non-PR screens.
- Added e2e/tools.spec.mjs for the passport, media kit, invoices and circles.
- Joined circles show Open as the main button. An empty Work Passport links to campaigns.

## Batch 3 - Work Passport, media kit, invoices, Instagram state (not run)
- Work Passport at /profile/passport, on the agency creator view and as a short line on linked PR sheet rows. Read from existing records only. "Paid on time" means the brand marked payment by the promised day.
- Media kit at /kit/<code>, off until the creator turns it on. Share, copy, new link, turn off. No phone number, and phone or WhatsApp links are left out of the portfolio. It shows only ratings the creator has already unlocked.
- Invoices at /profile/invoices: GST only with a GSTIN, print or save as PDF, cancel. No payment link or paid status. Included in data export, deleted with the account.
- The creator's name is copied onto each invoice (from_name), one column more than docs/18.
- The PR sees no rating. A brand team sees it only when verified.
- Profile shows "Instagram connection is not available yet". The manual check is unchanged.
- Run packages/db/supabase/0046.sql before deploying. Added packages/db/test/passport.test.js and four paths in e2e/a11y.spec.mjs.

## Batch 3 proposal (documents only)
- Added docs/18-passport-tools-proposal.md for Work Passport, media kit, invoice and the Instagram state. Not approved, nothing built.

## Batch 2 - Circles (not run)
- Hashtag circles anyone can join, at /circles. Discussion, announcement and question posts, replies, votes, report and block.
- A campaign can target up to 3 circles. The circle shows its open campaigns with View details and apply.
- Fusio admins create and remove circles on the Admin options page. Circle posts send no notifications.
- Run packages/db/supabase/0045.sql before deploying. Added packages/db/test/circles.test.js.

## Batch 2 proposal (documents only)
- Added docs/17-circles-proposal.md for Circles. Not approved, nothing built.

## Batch 1 - Soft Pop, remaining parts (not run)
- Campaign cards: brand first, bigger pay, shorter cover, details as chips, button reads "View details and apply".
- Creator Home shows one next step (content, Instagram or profile) instead of the profile card only.
- Signed-in creator menu is grouped, and opens as a bottom sheet on phones.
- Dark mode and the creator top header are kept. No SQL, no API change.

## Batch 0 - PR shortlist gaps (not run)
- Sheet has separate columns: Name, Instagram ID, Link, Followers, Avg views, Niche, Area, Quote, Status, Notes. Cards on screens under 1024px.
- PR can edit name, link, followers, avg views, niche and area in place for rows not linked to a Fusio profile. Link can be edited on any open row. Changing a name still needs approval again.
- Budget bar with amount used and left.
- A failed save keeps the Add creator form filled, and a sheet cell goes back to the saved value.
- PR screens show Sign out only, without the Profile and Community menu. No SQL, no API change.

## PR invite after sign-in (not run)
- A new PR who signs in from the invite page is brought back to the invite, without opening the link again.

## PR tests and linking on Confirm (not run)
- Confirm links an Instagram-only row to a Fusio profile whose Instagram an admin has checked.
- Added apps/api/test/pr.test.js, e2e/pr.spec.mjs, one database test and a sample PR user (local and tests only). No SQL.

## PR access on taken-down campaigns (not run)
- A PR can no longer open or export the sheet of a campaign an admin has taken down. The agency or brand team still can. Added checks in packages/db/test/pr.test.js.

## Proxy resets and CI (not run)
- API keeps idle connections open for 65 seconds, to stop the ECONNRESET proxy errors seen in browser tests.
- GitHub CI no longer runs browser tests. Run `pnpm e2e` on your computer. Lint, typecheck, tests and build still run in CI.

## Browser test and warning fixes (not run)
- Home on a wide screen had two campaign search boxes. The header one is now left out on Home, as on Discover. This caused the 4 desktop browser test failures.
- Removed the unused lint directive in the profile form. Set metadataBase, which Next.js warned about.

## Owner's run of Batch 2 (31 December 2026)
- Lint: no errors, one older warning. Typecheck and build passed. Tests passed: ui 2, web 7, db 32 (includes the PR rules), api 35.
- Browser tests did not start because port 4000 was in use.

## Batch 2 - optional PR role and shortlist sheet (not run)
- Per campaign: No PR or Assign PR. PR joins by a single-use invite link and gets a shortlist sheet at /pr. Agency or brand owner or admin sets commission and budget, approves, rejects, comments and confirms at /agency/pr/[campaignId].
- Confirm selects only creators who applied at the approved price. CSV export for Excel. Audit entries. Privacy notice has a new paragraph.
- Run packages/db/supabase/0044.sql before pushing.
- Database tests added in packages/db/test/pr.test.js. No API or browser tests. Nothing built, typechecked, linted or run.

## Batch 2 proposal (documents only)
- Added docs/16-pr-shortlist-proposal.md for the optional PR role and shortlist sheet. Not approved, nothing built.

## Batch 1, part 2 - headlines, pay size and header search (not run)
- Larger headlines, bigger pay on campaign cards, full-width tables.
- Creator header has a campaign search on screens 1280px and wider.

## Batch 1, part 1 - centre button and softer cards (not run)
- Phone bar has a centre + that opens "What do you want to do?" with actions for guest, creator or agency. Saved and New campaign moved into it.
- Campaign cards and Page 8 panels have 24px corners.

## Accessibility fixes from the desktop browser run (not re-run)
- Dark mode: readable category tag, profile "Done" label and Page 8 buttons. Profile preview link is underlined again.

## Loading placeholders match each screen (not run)
- One `PageSkeleton` picks the blocks for the current screen, replacing the shared three-card placeholder. Not built, tested or compared on screen.

## Page 8 - Brand, Create campaign and Your campaigns (not run)
- /brand: tabs, headline, labelled example card, trust strip, three steps and questions.
- /agency/new: Create and Your campaigns tabs, three-step form, deliverable quick-add, budget estimate, live creator preview (collapsible on phones), save then publish, status-first campaign cards.
- These pages are light in both themes, as the Page 8 brief asks. The header keeps the chosen theme.
- API: /me agencies now include `verified`; the agency campaign list also returns area, deadline, pay, barter, deliverables, city and dates. No SQL.
- Browser tests updated to open the Your campaigns tab. Not built, typechecked, linted, tested or compared by screenshot.

## Header, Home top and campaign cards to the approved pictures (not run)
- Wordmark header with lime-edged active link, bell and account circle. Signed-in creators find Theme and For agencies in the account menu.
- Home: dot on the label, search icon, dark selected chip, blue progress bar. Cards: taller cover with circles and initial, icons on deadline and facts.

## Header redesign (not run)
- Full-width header with a soft shadow, pill links, matching round controls and one account button when signed in. Restored the gap below it.

## Fewer link underlines (not run)
- Links no longer underline on tap or hover, including the two underlined actions on the campaign page. Keyboard focus outlines are unchanged.

## One loading placeholder and steadier tab switching (not run)
- Every screen uses the same skeleton.
- Home, Discover, My campaigns, Saved, Deliverables and Notifications show the last result when you come back and refresh quietly.
- The header account button no longer redraws on each page change. Tab rows stay in place.

## Phone bar and theme button spacing (not run)
- The open tab highlight now fits its name instead of stretching. The theme button icon is centred.

## Header, steadiness and phone bar (not run)
- One header for all pages: it sits outside the page column, so width, background and theme button no longer change between pages.
- Less shaking: stable scrollbar space, no sideways scroll, no card movement while scrolling, phone bar no longer hides on scroll.
- Phone bar: fully rounded, icons only, the open tab widens into a rounded highlight with its name.
- Not built, typechecked, linted, tested or compared by screenshot.

## Page 7 - creator profile and preview (not run)
- /profile: Edit and Preview tabs, photo with camera button, completeness with missing items you can tap, sections ordered Instagram, Rates, About, Basics, live preview beside the form on wide screens, unsaved/saved status in the save bar.
- /profile/preview: the card as agencies see it, copy link, and a "For you only" prompt.
- No API, SQL or field changes. Onboarding and the agency creator page are unchanged. Not built, typechecked, linted, tested or compared by screenshot.

## Browser test fixes
- First screen: lighter link colour in dark mode for "Browse campaigns first", which failed the contrast check.
- Agency sign-up browser test now fills area and phone and opens the draft form, matching the current registration screen.
- Owner's desktop run (30 December 2026): 89 passed, 2 failed (the two above). Phone run not reached. Fixes not re-run.

## Page 6 - owner's run and lint fix
- Removed an unused import on the campaign page that failed lint.
- Owner's run (30 December 2026): typecheck, tests (ui 2, web 7, db 28, api 35) and build passed. Browser tests did not start because port 4000 was in use.

## Page 6 - My Campaigns, Saved, Deliverables, Notifications
- One card layout on all four screens, with status, date, pay and a visible step bar. Shared tabs with counts. One rule decides status and next step, so the screens agree.
- My Campaigns: needs action, waiting, past. Saved: closing soonest first, remove with undo. Deliverables: agency note, paste button. Notifications: new first, time ago, mark all read.
- On these four routes the phone bar shows My campaigns in place of Chat, with counts.
- API (additive, no SQL): /me/applications also returns area, deadline, postBy, payWithinDays, barter and paidAt. /me/notifications also returns createdAt and agencyName.
- One browser test updated: the status list is now always visible, so it no longer opens "Status history".
- Not built, typechecked, linted, run, tested or compared by screenshot.

## Page 6 follow-up - closer to the preview
- Campaigns have an optional "Submit content by" date (run packages/db/supabase/0043.sql before pushing). Agencies set it on a draft; creators see it on the campaign page and their cards. It does not block a late submission.
- Opening a notification marks it read (POST /me/notifications/:id/read). Added one database test.
- The creator phone bar now shows My campaigns instead of Chat on every page. Community is in the account menu and the footer.
- Saved button, submit rows, done ticks, all-caught-up banner and card shading follow the preview.
- Browser test updated for the new live post label and button.
- Not built, typechecked, linted, run, tested or compared by screenshot.

## Page 5 - campaign detail and apply
- New layout to the approved preview: facts and trust first, sticky summary card on desktop, fixed pay and Apply bar on phones, small cover banner.
- Apply is now a sheet with guest, sent and applied views, quote filled from the reel rate, and checks under each field. The API request is unchanged.
- Apply is disabled when all spots are filled. The application count shows only after applying.
- Whole app: header wordmark is lowercase "fusio", the Inter and Plus Jakarta Sans font names now match the bundled fonts, and campaign pages highlight Discover.
- Browser tests updated and one added (e2e/apply-sheet.spec.mjs). No migration or API change. The production build succeeded and screenshots were taken with sample responses. Lint, typecheck script, unit, API and browser tests were not run on this change.

## Follower count checked by Fusio
- While checking Instagram, the admin can confirm the follower count. Creators and agencies see "Checked by Fusio on <date>", otherwise "Self-reported". Changing the count or username returns it to "Self-reported". No Meta API. Run packages/db/supabase/0042.sql before pushing. Added one API test. Not built, typechecked or run.

## Page 4 - creator Home and Discover
- New card, Home, Discover, filter sheet, creator top bar and phone bar (Home, Discover, Saved, Chat, Profile). Compensation filters by exact type, follower count applies only with its checkbox, Discover sorts Recommended by default. Guest Home shows a short Join strip. No migration or API change. Not built, typechecked, run or tried.

## Page 3 - welcome, onboarding, register and join
- Restyled to the approved preview. API calls and routing unchanged. Not built, run or tried.

## 2026-12-30 - Approved login and signup design, new colour theme
- /login, /signup, /forgot and /reset follow the approved preview: light split screen, phone header band and bottom button, Google first. Auth calls, redirects and role routing are unchanged. Forms now show their own field messages.
- Ink, cobalt, lime, peach and mist replace violet and coral, defined in packages/ui/src/tokens.css. No migration. Not built, run or tried.

## 2026-12-30 - Dark mode contrast on the first screen
- Lighter colour for the Continue links on the role cards. CSS only.

## 2026-12-30 - Simpler first screen
- At "/" the creator, agency and brand choice comes first, then numbered steps, fees and one set of links. The three repeated "For ..." cards are gone there; /home keeps them for signed-out visitors. No migration. Not built, run or tried.

## 2026-12-30 - Sign-in role switch
- Three choices now sit in one row with the right one highlighted. CSS only.

## 2026-12-30 - Lint fix
- Removed duplicate keys in e2e/agency-admin.spec.mjs.

## 2026-12-30 - No skipped browser tests
- Desktop and phone run one after the other, so data-changing tests run on both. The filter sheet tests are listed for phone only. Owner's run: 179 passed, 0 skipped.

## 2026-12-30 - Browser tests under load
- 4 workers instead of the default, 60 s per test and 10 s per check. Test settings only. Browser tests run by the owner: 168 passed, 14 skipped, 0 failed.

## 2026-12-30 - Browser test fixes
- Phone dark mode: lighter colour for the active bottom tab.
- Tests: publishable campaign data, a stand-in user with no role for agency sign-up, the profile Notifications link, and Copy link in the share sheet.
- No migration. Browser tests run by the owner: 168 passed, 14 skipped, 0 failed.

## 2026-12-30 - Batch 3: accessibility and SEO
- Page titles and descriptions per route, one H1 per page, shared F mark for header and tab icon, darker grey text, 44px chips and footer links, taller loading placeholders. No migration. Not run.

## 2026-12-30 - Two stale API tests
- They used accounts that already had a role. A test-only login with no role was added. Not run.

## 2026-12-30 - Agency or brand type
- New agencies.kind column, chosen at registration and shown in Admin lists. Run packages/db/supabase/0040.sql before pushing. Invite test fixed; API tests now run one file at a time. Not run.

## 2026-12-30 - Batch 2: creator decisions
- Home shows closing-soon and matched campaigns; Discover holds the filters, now with deadline and follower count.
- Cards show spots left, one deadline and an agency initial. Sample fallback details removed. Campaign page lists requirements and terms.
- Sign-in action on Save. Contact is joinfusio@gmail.com. Fixed Batch 1 lint, type and payment test errors. No migration.

## 2026-12-30 - Batch 1: guest experience and brand entry
- Signed-out screens show a guest state instead of a load error.
- Landing explanation, fee and payment wording, site footer, /brand page and a brand role choice.
- Publishing needs a 30+ character description and deliverables. Zero stats and empty ratings are hidden.
- Labelled phone bar, 404 page with search, sign-in explanation. No migration. Not built, typechecked, linted or tested.

## 2026-12-30 - Install admin from /admin
- /admin pages use the admin app name, icon and manifest on any address. The admin app covers /admin only and signs in at /admin/login. On one address, install admin before creator. No migration. Not built, run or tried.

## 2026-12-30 - Separate sign-in screens
- Creator, agency and admin each get their own sign-in screen with no menus. Signed-out visitors to admin pages are sent to the admin screen. No migration. Not built, run or tried.

## 2026-12-30 - Admin has its own sign-in
- /admin now keeps a separate saved sign-in from creator and agency on the same address. Admins sign in once more. Admin sign out ends only that sign-in. Phone alerts are still one per phone and address. No migration. Not built, run or tried.

## 2026-12-30 - Menu and tab icons
- Admin phone menu: Overview uses the home icon (the filled tick looked broken), and four items now fill the bar so the dot sits under its icon. Pages now name a tab icon, which should stop the favicon.ico 404. No migration. Not built, run or tried.

## 2026-12-30 - Fix: API returned 500
- web-push 4 has no default export, so the default import in apps/api/src/push.ts can stop the API from starting. Now uses named imports. No migration. Not built, run or tried.

## 2026-12-30 - Header stays put, footer at the bottom
- The top bar stays at the top while scrolling, and the Privacy and Terms footer sits at the bottom of short pages. CSS only. Not tried.

## 2026-12-30 - Floating phone menu
- The phone bottom menu is floating and icon-only, with a raised centre button (Discover for creators, New campaign for agencies) and a dot under the current page. White in the light theme, dark in the dark theme. Not built, run or tried.

## 2026-12-30 - More motion
- Heart on Save that fills and flies to Profile, sticky apply bar on phones, tick while typing, gliding tabs, count-up numbers, sections rise on scroll, Apply button shows progress then "Sent". Loading shimmer was already there. No migration. Not built, run or tried.

## 2026-12-30 - Polish details
- Card-shaped loading placeholders, spinner in busy buttons, messages that slide in with a tick on save, smooth sheets and lists, card lift on hover, pictures fade in, sliding Creator/Agency highlight, growing tab underline, aligned numbers. Motion is cut by reduced motion. No migration. Not built, run or tried.

## 2026-12-30 - Button squeeze
- Buttons, chips, tabs, menu items and pickers shrink slightly while pressed. Off with reduced motion. CSS only. Not tried.

## 2026-12-30 - Short applicant cards, Admin tabs, choice on Home
- Applicant cards show name, quote, followers, rating and actions; the rest is behind "Show more". Phone stays visible once unlocked.
- Admin is split into Overview, Checks, Reports and Logs, with waiting counts.
- Signed-out visitors who open /home see the creator or agency choice until they close it. Campaigns stay readable.
- docs/04 describes the new controls. Browser tests updated. No migration. Not built, run or tried.

## 2026-12-30 - Themed controls, role choice before sign-in, compact layout
- Browser lists, date pickers, number boxes, tick boxes, file buttons, form error bubbles and the phone share menu are replaced by Fusio's own (packages/ui/src/controls.tsx). Google's sign-in button and the device's file chooser and keyboard stay.
- "/" now asks new visitors to choose creator or agency before sign-in (it used to redirect to /home). The choice travels as ?as= and decides where sign-in lands. The installed app now opens at "/".
- Compact layout with sizing taken from UIkit (not added as a dependency). Agency menu has a Dashboard item.
- Browser tests updated for the new list and date controls. No migration. Not built, run or tried.

## 2026-12-30 - New look removed
- The owner did not like the new colours and asked to go back. The other fixes in that change were removed with it, including the font names in kit.css. No migration.

## 2026-12-30 - Choose creator or agency after sign-in
- New page /welcome. After sign-in, a person with no profile and no agency chooses creator or agency. Agency members go to /agency and creators to /home. A link back to a campaign still wins.
- The choice is a starting point, not a lock: one account can still do both. No migration. Not built, run or tried.

## 2026-12-30 - Visitor limit check result
- The owner saw the same address through the web app and directly, so signed-out visitors are counted apart. No change needed. Docs only.

## 2026-12-30 - Privacy notice and terms match Google-only sign-in
- Removed the password wording. The privacy notice now also covers agency details, the Instagram check, administrator lists and what is kept after deletion. Still a draft for the lawyer.
- Removed the list of differences from docs/15. Not built, run or tried.

## 2026-12-30 - Visitor address check, lawyer pack, docs cleanup
- New GET /health/address returns the caller's own address as the rate limit sees it, to check whether signed-out visitors are counted apart (docs/14). No migration. No test added. Not built, run or tried.
- New docs/15-lawyer-pack.md.
- Out-of-date status notes replaced in docs/11, 13 and 14.

## 2026-12-30 - Launch limit: 50 creators and 50 agencies
- New creator profiles and new agencies are refused once the limit is reached ("Places are full for now"). Existing ones keep working and count. Deleted accounts and closed agencies free their place. Team members joining an agency are not limited.
- Admin shows places taken and changes each limit.
- Migration 0038 adds launch_limits. Run packages/db/supabase/0038.sql before pushing.
- Type check and lint passed on Claude's copy. The owner ran the tests (all tasks passed), ran 0038.sql, pushed and checked Admin > Places on the live app.

## 2026-12-30 - Google sign-in confirmed; notes updated
- The owner confirmed Google-only sign-in on the laptop and on the live app (admin and agency), and reported the open live checks done.
- The database password was reset after being exposed in a chat.
- Docs only: local testing and database password notes in docs/13, HANDOFF.md brought up to date.

## 2026-12-30 - Google only for sign-in
- While Google is on, the sign-in page no longer shows the email form or "Forgot password?", and /forgot points to sign-in. EMAIL_SIGNUP=1 brings them back.
- Turning off the Email provider in Supabase (docs/13) is a separate step.
- Not built or tried.

## 2026-12-30 - Google button missing on the live app
- turbo.json did not pass GOOGLE_CLIENT_ID to the web build, so Google sign-in stayed off. Also adds EMAIL_SIGNUP, GOOGLE_SITE_VERIFICATION and VERCEL_PROJECT_PRODUCTION_URL.
- Not built or tried.

## 2026-12-30 - Google sign-in on our own address (off until set up)
- "Continue with Google" is now Google's button, giving Supabase an ID token, instead of a redirect through supabase.co. Needs GOOGLE_CLIENT_ID as well as GOOGLE_SIGNIN=1.
- While Google is on, the email sign-up form is hidden unless EMAIL_SIGNUP=1. packages/db/supabase/google-only-signup.sql blocks non-Google sign-ups on the server (a Supabase hook).
- Security policy allows accounts.google.com only when Google is on. Privacy notice says what Google sends us. Home says what Fusio does. Optional GOOGLE_SITE_VERIFICATION tag.
- Nothing built, run or tried.

## 2026-12-30 - Accessibility test waits for the page to load
- GitHub ci: 166 passed, 2 failed (colour contrast on the Save button, phone). Likely cause: the check ran while the page was still loading. Not reproduced.
- e2e/a11y.spec.mjs now waits for the network to be quiet before checking each page. No app change. Not run after the change.

## 2026-12-30 - CI checkout fix
- GitHub ci failed at its first step: the repository uses SHA-256 commit ids, which actions/checkout@v4 cannot fetch. Now actions/checkout@v7. No app change.
- Not yet run on GitHub. No successful ci run was found, so later steps may still fail there.

## 2026-12-30 - Featured campaigns
- Admin lists > Campaigns has "Feature" and "Stop featuring" for published campaigns. Featured campaigns come first on Home and show a "Featured" label. Free, no end date.
- Migration 0037 adds campaigns.featured_at. Run packages/db/supabase/0037.sql before pushing.
- New read-only packages/db/supabase/check-0032.sql for the unconfirmed 0032 columns.
- Claude's copy: lint, typecheck and build clean; API 34 passed, database 31 passed. Browser tests not run; the screens not looked at.

## 2026-12-30 - Admin can take down a campaign
- Admin lists > Campaigns has "Take down". The campaign closes for good, waiting applications close, and the agency and agreed creators are notified. Community posting stops.
- Migration 0036 adds campaigns.removed_at. Run packages/db/supabase/0036.sql before pushing.
- One new API test.

## 2026-12-30 - Search engine setup (off)
- Adds robots.txt, a sitemap and titles for the public pages. Nothing is listed until SEARCH_INDEXING=1 is set in the web project (docs/13). No migration.
- One new browser test, not run. Claude built the web app and checked the page tags and sitemap with the setting off and on.

## 2026-12-30 - Test results and a test fix
- The post-by API test called a route that does not exist; fixed. No app code changed.
- Owner: lint, typecheck and build clean; journeys, agency-admin and accessibility browser tests 149 passed, 11 skipped. Claude's copy after the fix: API 32 passed, database 31 passed.

## 2026-12-30 - Cities and categories, Admin search on the server
- New page /admin/options: platform admins add and remove cities and categories. The campaign form, the creator's niche and Home use these lists. City on a campaign is now a choice, not typed text.
- Admin lists search on the server, by name (campaigns: title or agency), so rows beyond the first 500 are found. Search no longer matches status or dates.
- Migration 0035 adds list_options, starting with Food, Beauty, Fashion, Lifestyle and Coimbatore. Run packages/db/supabase/0035.sql before pushing.
- New API test and accessibility check. Lint and type-check passed on Claude's copy. Tests and the screens have not been run.

## 2026-12-29 - Instagram verification, Google sign-in, Admin search
- Creators can ask for an Instagram check: they put a code in their bio and an admin verifies it in Admin. Agencies see "Verified" until the username changes. Migration 0034: run packages/db/supabase/0034.sql before pushing.
- "Continue with Google" is built but hidden until Google is set up (docs/13) and GOOGLE_SIGNIN=1.
- Admin lists have a search box over the loaded rows.
- One new API test. Nothing here has been built, run or tried. The owner chose to build first and test at the end.

## 2026-12-29 - Browser test results
- The owner ran pnpm e2e: 162 passed, 14 skipped. This covers link previews, the signed-out campaign view, the Share button, the live post link and admin lists. Lint, typecheck and pnpm test results for this work were not shown.

## 2026-12-29 - Post-by reminders
- Deliverables show creators and agencies the campaign's post-by date, and say when it has passed with no live link saved. It is a note on the screen; no email or notification is sent. No migration.
- New API test. Not yet built, run or tried.
- The owner pushed admin lists (5a81d12) before running tests, to test later.

## 2026-12-29 - Admin lists
- New page /admin/lists with users, agencies and campaigns: names, states, dates and counts. No phone numbers or email addresses. Up to 500 of each.
- New API routes GET /admin/users, /admin/agencies and /admin/campaigns, for platform admins only. No migration.
- New API test, browser test and accessibility check. Not yet built, run or tried.

## 2026-12-29 - Live post link
- After content is approved, the creator can save the link to the published post, and change it. The agency sees it under Deliverables and is notified.
- Migration 0033 adds deliverables.live_url and live_at. Run packages/db/supabase/0033.sql before pushing.
- New API test and a longer browser test. Not yet built, run or tried. Fusio does not check that the link works or that the post is still up.

## 2026-12-29 - Share button
- A Share button on the campaign page and on published campaigns in the agency screens. On touch screens it opens the share menu; elsewhere it copies the link. New file apps/web/app/(app)/share.tsx.
- New browser test in e2e/preview.spec.mjs. Not yet built, run or tried on a phone. No migration.
- The owner replied done to the link preview and signed-out steps; results were not listed.

## 2026-12-29 - Signed-out visitors can see a shared campaign
- The campaign page no longer shows "Could not load" to a signed-out visitor. It shows the campaign with "Sign in to apply" and "Create account", without report buttons or the community link. It shows only what the API already served to anyone.
- Signing in from there returns to the campaign. Creating an account still goes to onboarding.
- New browser test in e2e/preview.spec.mjs. Not yet built, run or tried with real sign-in. No migration.

## 2026-12-29 - Link previews for campaigns
- A shared campaign link now carries the title, pay, area, agency, closing date and the Fusio icon. Drafts and other hidden campaigns get the plain "Fusio" title. New file apps/web/app/(app)/campaigns/[slug]/layout.tsx.
- Signed-out visitors could not read the campaign page itself at this point (changed above).
- New browser tests in e2e/preview.spec.mjs. Not yet built, run or tried in WhatsApp. No migration.

## 2026-12-29 - A removed review still counts as written
- Bug found by the new review test: after an admin removed someone's review, that person no longer saw the other side's review and was offered the form again, which then failed. The database hides removed reviews from the signed-in role, so the check now runs outside it.
- Changed packages/db/src/campaigns.ts. Who may see which review is otherwise unchanged. The owner then ran lint, typecheck, pnpm test (API 27 passed) and pnpm e2e (148 passed, 14 skipped): all passed. Not tried on the live app. No migration.

## 2026-12-29 - Tests for review removal, Instagram and description
- Three API tests added to apps/api/test/account.test.js. Two passed at first run; the review test found the bug above and passes with the fix. No migration.
- The owner ran pnpm lint after the lint fix: no errors. Pushed d04a1c0.

## 2026-12-29 - Lint fix in the security policy test
- The owner ran pnpm lint: 3 errors, "window is not defined" in e2e/csp.spec.mjs. Declared window as a global in that file. No change to the app. Lint not yet rerun. No migration.
- Same run: typecheck passed, pnpm test passed (database 31, UI 2, web 7, API 24), pnpm e2e 148 passed and 14 skipped.

## 2026-12-29 - Remove unused community demo files
- Deleted post.tsx, store.ts, joined.ts, community-data.ts, lib/community.ts and lib/community.test.mjs. Nothing else imported them. The web test script now runs only the applicant tests, so the web test count drops.
- No change to the app. Build and tests passed (see above). No migration.

## 2026-12-29 - Test that a suspended account is stopped
- The stand-in login (development and test only) now applies suspension, as real sign-in already did. No change to the live app's behaviour.
- The admin test in e2e/agency-admin.spec.mjs now checks that a suspended account can read but not post, sees the message on screen, and can post again once lifted. Passed in the full browser run. No migration.

## 2026-12-29 - Browser tests for drafts, agency sign-up and admin
- New e2e/agency-admin.spec.mjs (desktop only): editing a draft, registering an agency and verifying it, and dismiss, remove, suspend and lift in Admin. No change to the app. The owner ran them on their own: 3 passed. Pushed 66ca909. No migration.
- It does not check that a suspended account is stopped, because the stand-in login does not apply suspension.
- The owner ran the community tests: 3 passed, eslint clean on that file, pushed 4632ded.

## 2026-12-29 - Browser tests for community and pause
- New e2e/community.spec.mjs (desktop only): question votes, accepted answer, blocking and unblocking, pause and resume. No change to the app. Not yet run. No migration.

## 2026-12-29 - Stricter security policy checked
- The owner ran browser tests: 142 passed, 8 skipped. Pushed b4a79b0 (it was reverted once and brought back).
- The live /home header has a script nonce. The owner's Console screenshot on Profile, after removing a photo, showed no errors. Sign out and in under the new policy was not confirmed.
- Lint, typecheck and pnpm test results were not listed.

## 2026-12-29 - Stricter Content-Security-Policy
- Scripts now run only with a per-page random value (nonce). script-src no longer allows inline scripts. The policy moved from next.config.mjs to apps/web/proxy.ts. Styles still allow inline ones.
- Every page is now rendered on request, not built once. This uses more of the Vercel function allowance and can make first loads slower.
- New browser tests in e2e/csp.spec.mjs. Not yet built or run. No migration.
- The owner replied "next" after the applicant test ZIP; no results were listed.

## 2026-12-29 - Tests for applicant filters and comparison
- The filter, sort, comparison and bulk-selection rules moved from the applicants page to apps/web/lib/applicants.ts. The page should behave as before.
- New tests: apps/web/lib/applicants.test.mjs (7) and one browser test in e2e/journeys.spec.mjs (desktop and phone). Not yet run. No migration.
- The owner replied done to the filter sheet steps; check results were not listed.

## 2026-12-29 - Discover filter sheet on phones
- Below 768 px, Discover shows the keyword box and a Filters button. The other filters, sorting and follower fit open in a bottom sheet with "Clear filters" and "Show N campaigns". Esc and a tap outside close it. Wider screens are unchanged.
- No migration. New browser tests in e2e/journeys.spec.mjs and e2e/a11y.spec.mjs (phone only). Not yet run, built or seen on a real phone.
- Correction to the entry below: the dark mode link fix has since passed (browser tests 133 passed, 5 skipped).

## 2026-12-29 - Dark mode link contrast
- Browser tests: 131 passed, 5 skipped, 2 failed. Plain links on /profile/preview were too faint in dark mode. Fixed in kit.css, not yet rerun.
- API tests 24 passed, lint and typecheck clean.

## 2026-12-29 - Test results and a test fix
- Owner ran pnpm test at 99f4fd6: database 31 passed, UI 2, web 5, API 23 passed and 1 failed. /health/errors ok on the live web app.
- The failure was a mistake in the account deletion test: a sample id contains the sample phone number. Test fixed, not yet rerun. No app change.

## 2026-12-29 - Tests for account deletion, rates and reviews
- New apps/api/test/account.test.js: account deletion, portfolio and the rate card, and reviews from both sides. No change to the app. Not yet run.

## 2026-12-29 - Admin numbers
- Admin shows totals for accounts (and new in 7 days), creator profiles, agencies, published campaigns and applications. Read from our own tables. No tracking, no new service, no migration.
- Not counted: page views, visitors or trends over time. Published campaigns include any past their deadline.
- Test added to apps/api/test/marketplace.test.js. Not yet run or tried. The owner replied done to the error alert steps; results not listed.

## 2026-12-29 - Error alerts
- New `GET /health/errors`: 503 if a server error was recorded in the last 2 hours. It shows no details.
- New workflow .github/workflows/alerts.yml calls it each hour through the web app. GitHub emails a failed run. No new service.
- GitHub may run it late or skip a run, and one error can be emailed twice. Errors the database could not record are not seen unless the check itself fails.
- New test apps/api/test/alerts.test.js. Not yet run or tried. The owner replied done to the retry protection steps; results not listed.

## 2026-12-29 - Retry protection
- Creating an agency, campaign, community post or reply, or sending a content link, now carries a retry key. Sending it again returns the first answer and makes no second copy.
- The web app keeps the key until it gets a clear answer, and shares one request on a double press. A page reload forgets the key.
- The key and the work are saved separately. If the server stops between the two, a retry after 5 minutes can still make a copy.
- Migration 0032 (run packages/db/supabase/0032.sql first). New tests packages/db/test/retry.test.js and apps/api/test/retry.test.js. Not yet run or tried.

## 2026-12-29 - Checks on 0029 to 0031
- The owner confirmed 0029, 0030 and 0031 applied, pushed 69b3a5e and /health ok.
- The owner replied "tested" for the photo report, cover and logo, Discover, creator profile and engagement steps. Results and check output were not listed.

## 2026-12-29 - Self-reported engagement
- Creators can add average reel views and engagement rate. Agencies see them, filter by engagement, sort and compare. Not verified.
- Migration 0031. New database test. Not yet run or tried.
- The owner replied done to the Discover and creator profile steps; results not listed.

## 2026-12-29 - Creator profile for agencies
- Members of verified agencies can open a creator's profile from applicants or by its link, and report its photo. No phone number, lowest rate only.
- Creators can preview it and copy the link from Profile.
- No migration. New database test and accessibility path. Not yet run.
- Privacy notice updated. It still needs the lawyer check.

## 2026-12-29 - Discover page
- Keyword, city, category, compensation, pay range, follower fit and sorting, with suggestions when nothing matches. Added to the main menu.
- No migration. Added to the browser tests for accessibility and sideways scroll. Not yet run.
- Filtering is in the browser over up to 500 campaigns. Filters are not a bottom sheet on mobile yet.

## 2026-12-29 - Photo reports, covers and logos
- The owner replied done to the 0029 and 0030 steps. Results of the checks and live tries were not listed.

## 2026-12-29 - Campaign cover photo and agency logo
- Editors add a cover to a campaign that is not closed, including a published one. Owners and admins add a logo. Both on the agency dashboard.
- Anyone outside the agency can report a cover. A logo is reported with the agency profile. Admins can remove either.
- Closing an agency removes its logo and covers. Uses the same R2 bucket and settings.
- Migration 0030 (run after 0029). New database test. Not yet run or tried.

## 2026-12-29 - Report a creator photo
- Any member of an agency the creator applied to can report the photo. Admins see it, then remove it, dismiss the report or suspend the creator. Removal also deletes the file.
- The "Your photo" section now appears after the first profile save without a refresh.
- Migration 0029 (run packages/db/supabase/0029.sql first). New database test. Not yet run or tried.
- The creator is not told when a photo is removed, and can upload another.

## 2026-12-29 - Creator photo live check
- The owner uploaded a photo on the live app and replied done to the view-as-agency and remove checks.
- Database tests 25 passed and API tests 19 passed; pushed fa5050d.

## 2026-12-29 - Test order fix and check results
- Owner reported: browser tests 123 passed and 5 skipped, lint and typecheck clean, 0028 applied, API health ok.
- Database tests: 22 passed, 3 failed. The agency dashboard, profile and report tests ran after the agency was closed. Moved them before it. Not yet rerun.
- apps/api/test/marketplace.test.js was cancelled in the same run. Cause not known; needs a run on its own.

## 2026-12-29 - Creator photo (Cloudflare R2)
- Creators can add, change and remove a photo. Agencies see it on applicants. The bucket is private and links are signed.
- Photos are shrunk in the browser to 512 px JPEG, which drops location data. Off until the four R2 settings exist.
- Migration 0028. New test apps/api/test/storage.test.js. Not yet run or tried. Signature checked once against the AWS example.

## 2026-12-29 - Payment record live checks
- The owner reported browser tests 123 passed, 5 skipped, pushed 054da27, saw /health ok and replied done to the due date and barter cancel checks.

## 2026-12-29 - Payment record
- Approved cash work on a campaign with payment days shows a due date to both sides.
- Campaign pages show how many of the agency's payments were marked on time, and how many are overdue. It appears after 3 results; unpaid ones count 7 days after the due date.
- Creators can cancel barter work from My Campaigns, for example if the item never arrives.
- No migration. New test packages/db/test/payments.test.js. Not yet run or tried.

## 2026-12-29 - Barter and mixed pay
- Campaigns are paid, barter/product only, or both. The card and home filter show which.
- Barter-only work takes no quote, ends at Approved, can be reviewed then, and cannot be marked paid.
- Migration 0027. New test packages/db/test/barter.test.js. Not yet run or tried.

## 2026-12-29 - Live checklist
- The owner replied "done" to the live-test checklist and reported no failures. Individual results were not listed.

## 2026-12-29 - Database check for 0024 to 0026
- Added packages/db/supabase/check-0024-0026.sql (read only). The owner ran it on 29 December 2026: all six values true, API health ok, main at 4a66643. Migrations 0024 to 0026 are applied.

## 2026-12-29 - Creator languages
- Optional on the profile, shown to agencies on applicants and comparison. Migration 0026. Not yet tested.

## 2026-12-29 - Report agency profiles
- Signed-in non-members can report a profile; admins can clear it or dismiss. Migration 0025. Not yet tested.

## 2026-12-29 - Agency profile
- Owners and admins set an About text and website, shown on campaign pages. Migration 0024. Not yet tested.

## 2026-12-29 - Agency dashboard
- /agency shows waiting applicants, content to review and payments to mark, per campaign. "For agencies" opens it. No migration. Not yet tested.

## 2026-12-29 - Bulk shortlist and reject
- Up to 30 ticked applicants at a time. No migration. Not yet tested.

## 2026-12-29 - Home feed order
- Campaigns matching the creator's followers, niche and area come first. No migration. Not yet tested.

## 2026-12-29 - Admin activity log
- Admin shows the last 50 recorded actions. No migration. Not yet tested.

## 2026-12-29 - Paging for saved, notifications and deliverables
- These lists now load every page, up to 500 items. No migration. Not yet tested.

## 2026-12-29 - Live checks
- Owner confirmed 0022 and 0023 applied, pushed up to 51868e9 and API health ok.
- Owner reported working on the live app: sign-up and password reset, campaign apply to review, moderation, suspension, team invites and export.

## 2026-12-29 - Campaign totals
- Application count and agency paid count. No migration. Not yet tested.

## 2026-12-29 - Campaign terms
- Usage rights, payment days, delivery time and terms acceptance. Migration 0023. Not yet tested.

## 2026-12-29 - Suspension
- Admins can suspend and restore accounts. Migration 0022. Not yet tested.

## 2026-12-29 - Tests for recent features
- Database tests for reply moderation, invites, export and agency closing. Not yet run.

## 2026-12-29 - Team invites
- Invite links, team list and member removal. Migration 0021. Not yet tested.

## 2026-12-29 - Longer lists
- Campaign and applicant lists load all pages, up to 500. No migration. Not yet tested.

## 2026-12-29 - Campaign city and dates
- Optional city, visit date and posting date. Migration 0020. Not yet tested.

## 2026-12-29 - Community notifications
- Authors hear about replies; members hear about announcements. No migration. Not yet tested.

## 2026-12-29 - Operations
- Shared write rate limit, server error list, manual backup script. Migration 0019. Not yet tested.

## 2026-12-29 - Agency closing and data export
- Owners can close an agency; people can download their data. No migration. Not yet tested.

## 2026-12-29 - Moderation of replies and reviews
- Report a reply or a received review; platform admins remove or dismiss; agencies remove replies in their community.
- Migration 0018. Not yet tested.

## 29 December 2026 - checks passed
- On 29 December 2026 the owner ran, on Windows: lint, typecheck, tests (35 passed), build and browser tests (119 passed, 5 skipped).
- Updated one API test for the follower limit.
- No automated test covers account deletion, reviews, portfolio and rates, applicant filters and comparison, or the Instagram and description fields. The follower limit is covered by an API test.

## 29 December 2026 - portfolio and rate card
- Creators add an about text, up to five portfolio links and rates for a reel, story and post.
- Agencies see the lowest rate on application and the full rate card from shortlisting (D2). Migration 0017.

## 29 December 2026 - reviews
- After work is paid, the agency and creator can each rate the other once (1 to 5, optional comment).
- Average rating shows on campaign and applicant cards. You see the other review only after sending yours.
- Migration 0016 (`reviews`).

## 29 December 2026 - applicant filters and comparison
- Filter by status, niche, followers and quote, sort, and compare up to three applicants.
- Fixed: the filled-spots count now includes selected creators who have moved on to later stages.

## 29 December 2026 - Instagram, description, follower limit
- Creators add an Instagram username; applicants show a link to it.
- Campaigns have a description and an optional maximum follower count.
- Applying is refused when the follower count is outside the range (`NOT_ELIGIBLE`). Migration 0015.

## 29 December 2026 - docs check
- Removed the leftover "Sample" labels on campaign cards and applicant phone numbers.
- docs/11: gaps between the code and the docs.

## 28 December 2026 - account deletion, legal pages, CSP
- Delete account on the profile page (`DELETE /me`). Migration 0014 adds `users.deleted_at`.
- Draft privacy notice and terms at /privacy and /terms. Business name and contact are in `apps/web/app/legal.ts`.
- Content-Security-Policy on the web app in production.

## 2026-12-28
- Sign-up (`/signup`), forgot password (`/forgot`) and set new password (`/reset`), linked from sign-in. Checked against a stand-in Supabase; not yet on the live project.
- Docs brought up to date with the deployment and what is built (05, 07, 08, 10, 11, 13, 14, README).
- Deployed to Vercel and confirmed by the owner: sign-in, profile, admin, agency verification and publishing. Removed the hard-coded "Sample data" badge; renamed "Agency demo" to "For agencies".
- Fixed: the API crashed on Vercel with ERR_REQUIRE_ESM. The API is now built as an ES module (`apps/api/package.json`, `.js` import endings); its tests stay CommonJS. Checked on Linux, Node 22: lint, typecheck, tests and build passed; browser tests 107 passed, 5 skipped. This includes the pause, votes and blocking changes below. Not yet confirmed on Vercel.
- Fixed: Vercel started the API from `app.ts` ("Invalid export found"). Renamed to `create-app.ts`, so `main.ts` is the entry. Checked with a local `vercel build`; not yet confirmed on Vercel.
- Prepared Vercel deployment: web `/api` address from `API_URL`, database certificate from `DATABASE_CA`, `vercel.json` for both apps, admin SQL (make-admin.sql). Not run and not deployed.
- Agencies can pause and resume campaigns. Communities have votes on questions, one accepted answer (marked by the agency) and blocking. Migration 0013 (packages/db/supabase/0013.sql). Written without installed dependencies: lint, typecheck, tests, build and browser tests have NOT been run.
- Hosting approved: Vercel, Supabase, Resend and Cloudflare (docs/13).
- Step 6, part 1: API rate limits, security headers and a written review (docs/14-security-review.md).
- Step 5d, part 6: agencies edit drafts and close campaigns; creators can apply again after a closed or cancelled application; home filters by all categories and pay.
- Step 5d, part 5: agency registration; admin screen limited to platform admins (verify agencies, remove or dismiss reported posts); only verified agencies can publish. Migration 0012 (packages/db/supabase/0012.sql), not yet run on Supabase.
- Step 5d, part 4: communities are stored in the database (join, posts, replies, reports; agency announces, pins and removes). Migration 0011 (fusio-supabase-0011.sql), not yet run on Supabase. Votes, blocking and accepted answers from the demo were removed.
- Step 5d, part 3: campaigns store category, deliverables and follower range; saved campaigns are stored per user. New migration 0010 (SQL file for Supabase: fusio-supabase-0010.sql), not yet run on Supabase.
- Step 5d, part 2: `/agency/new` saves drafts, lists the agency's campaigns and publishes drafts through the API. Category, deliverables and follower range were removed from the form because the database does not store them.
- Step 5d, part 1 confirmed on Windows by the owner (109 browser tests, 3 skipped).
- Step 5d, part 2: agencies save campaign drafts and publish them from the new campaign screen. Category, deliverables and follower range were removed from that form until the database stores them. Added docs/HANDOFF.md.
- Step 5d, part 1: onboarding and profile save the creator profile (`PUT /me/creator-profile`), so a signed-in user can apply. The demo bio, languages, rate and statistics were removed from the profile screen. With `DATABASE_URL` empty, saved profiles are lost when the API restarts.
- Database tables (migrations 0000-0009) created on Supabase by the owner through the SQL Editor.
- Step 5c: email and password sign-in with Supabase Auth (`/login`, sign out). The API checks each token against the project's public keys. Tested against a stand-in server, not yet on Supabase.
- Step 5b confirmed on Windows by the owner.
- Step 5b: the API can save to the database in `DATABASE_URL` (`pnpm db:setup`, `pnpm api:supabase`), still with the stand-in login. Tested on local PostgreSQL 16, not yet on Supabase.
- Fixed (migration 0009): a non-superuser database owner could not switch to `app_user`.
- Step 4f confirmed on Windows by the owner (104 browser tests, 2 skipped).
- Step 5a: documented the Supabase settings and listed them in `.env.example`. The app does not read them yet.
- Creators submit content links through the API. Agencies approve or request changes with a note, then mark payments as paid (record only).
- Fixed: a resubmitted link could never move an application to Approved.
- Recorded the service accounts in docs/13. No service is connected to the app yet.
- Applications have an optional availability date and message.
- Filling the last spot closes the other waiting applications.
- Notifications now come from the API, including agency notifications for new and withdrawn applications. Applicants has a campaign picker.
- Renamed the product from CreatorHub to Fusio, including package names (@fusio/*) and the UI kit file.

## 2026-12-27
- Campaign list, campaign details, apply, My Campaigns (with withdraw) and applicants now use the API with the stand-in login. Data resets when the API restarts.
- The web server now listens on this computer only, so the stand-in login is not reachable from the network.
- Confirmed on Windows by the owner: step 4c, all 96 browser tests.
- UI kit components the screens use: step tracker, empty, loading and error states, notification items, filter chips and segmented tabs.
- Fixed: the confirm dialog's button had dark text on violet. Browser tests now check the open dialog.
- Accessibility: automated axe and keyboard checks for every screen; fixed low contrast on dark-theme violet and the Closed badge.
- Installable PWA: manifest, icons and an offline page. Pages and data are not cached.
- Demo screens: onboarding, saved campaigns, deliverables, notifications and admin queue (sample data, nothing saved, no admin access control).
- API endpoints for campaigns and applications, with request validation in the new packages/types. Sample data in memory only; screens do not use it yet.
- Stand-in login for local development (`DEV_LOGIN=1`); it refuses to start unless NODE_ENV is development or test.
- New migration 0006: row rules for API reads; applicants keep sight of closed campaigns.
- Data rules for community, deliverables, payment status and notifications (tested in memory, not used by the app yet).
- Application status service with permission checks, selection limit, status history and audit log (tested in memory, not used by the app yet).
- Phase 2 started: packages/db with schema, migrations, row-level security, permission rules, sample seed and in-memory Postgres tests. Not connected to the app or any hosted database.
- Web package marked as an ES module to remove the Node test warning.
- Added ESLint and Playwright journeys (desktop and phone); API no longer sends X-Powered-By.
- API: startup environment checks, error envelope, request IDs and JSON request logs, with tests.
- Docs: added proposed Phase 0 plan and conflict list; no product code.
- Applied Phase 0 decisions D1-D12 to docs and UI kit HTML.
- Added partial Phase 1 foundation (see docs/08 section 13).
- Added creator app shell, theme toggle, Lucide icons and self-hosted Inter / Plus Jakarta Sans.
- Added form, feedback, status-tracker and confirm-dialog components.
- Added /home campaign feed and campaign details with demo apply form (sample data, nothing saved), styled with the UI kit CSS. Fixed stretched badges.
- Added /my-campaigns and /profile with sample data (nothing saved).
- Added campaign community demo: /communities and /communities/[slug] (explicit join, announcements, discussion, Q&A, selected area, report/block). Sample data, nothing saved; access rules are UI-only.
- Matched the UI kit: icons in navigation and community posts, shorter composer, header alignment.
- Added agency community demo at /agency/community (announce, pin, answer, remove). Sample data, nothing saved.
- Added Communities to the creator nav and community access-rule tests.
- Added agency demo: /agency/new (live preview) and /agency/applicants (shortlist, select, reject). Sample data, nothing saved.
