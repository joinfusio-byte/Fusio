# Decisions and Open Questions

## 1. Decision log

| Date | Decision | Reason |
| --- | --- | --- |
| 27 Dec 2026 | Hybrid product, marketplace first | Paid-campaign discovery solves the immediate problem; community improves retention |
| 27 Dec 2026 | Start in Coimbatore | Hyperlocal supply/demand is easier to recruit and trust |
| 27 Dec 2026 | One responsive website with separate desktop/mobile layouts | Same product and data without maintaining separate websites |
| 27 Dec 2026 | PWA before Play Store app | Faster validation; native app after repeat usage |
| 27 Dec 2026 | Next.js over plain React/Vite | Public SEO pages, sharing previews, server rendering and mobile performance |
| 27 Dec 2026 | Modular monolith, not microservices | Faster MVP, lower cost, sufficient scale path |
| 27 Dec 2026 | PostgreSQL as primary database | Relational marketplace workflows, transactions and constraints |
| 27 Dec 2026 | Supabase free tier for MVP | Database, auth and realtime together |
| 27 Dec 2026 | Cloudflare R2 for media | Keeps files out of PostgreSQL and avoids high egress cost |
| 27 Dec 2026 | Violet/coral colour theme | Creator energy with professional trust; avoids copying LinkedIn/Reddit/Instagram |
| 27 Dec 2026 | Complete UI kit before prototype/screens | Consistency across the entire app |
| 27 Dec 2026 | Explicit join/apply for campaign community | Prevents spam and accidental membership |
| 27 Dec 2026 | Hide contact details until selection | Reduces spam and off-platform leakage |
| 27 Dec 2026 | No real payments/escrow in MVP | Validate marketplace before legal/financial complexity |
| 27 Dec 2026 | No Instagram scraping | Platform, reliability and compliance risk |
| 27 Dec 2026 | Opus for architecture, Sonnet for feature development | Balances reasoning quality, speed and cost |
| 2 Jan 2027 | Complete UI/UX rebuild, direction "Fable, in lilac" (docs/03, docs/04) | Context: earlier screens had drifted across many UI batches and no longer read as one product. Alternatives: polish the existing screens, or keep the layout and change colour only; both rejected by the owner in favour of a from-scratch rebuild. Consequences: new tokens, primitives, shell and every screen; older UI docs archived in docs/archive; URLs unchanged so API notifications, e2e tests and per-host routing keep working |
| 2 Jan 2027 | Phone navigation per role with a labelled floating tab bar; visitors browse without signing in | Native app patterns (Apple HIG, Material 3). Replaces the single Search-centred pill and the phone sign-in gate for visitors, matching the product brief that visitors browse campaigns and circles |
| 2 Jan 2027 | Palette additions: secondary and muted text, input border, error colour, chip text colours | The Dusty Lilac set had no secondary text, no error colour, and violet and the hairline border fail WCAG where they were used; each addition is checked for AA contrast in docs/03 |

## 2. Assumptions to validate

- Coimbatore has enough creators and agencies for a liquid first marketplace.
- Agencies will publish compensation ranges publicly.
- Creators value payment-status transparency enough to return.
- Campaign communities increase application quality and retention.
- Agencies will pay subscription or featured-listing fees after seeing qualified applicants.
- Manual creator metrics are acceptable until verification/integrations improve.
- A PWA is sufficient for the private beta.

## 3. Open product questions

1. What is the final product name and domain?
2. Which creator niches launch first?
3. What minimum follower/engagement criteria define a verified creator?
4. How is Instagram ownership verified?
5. Are barter-only campaigns allowed, and how are they labelled?
6. When exactly are phone/WhatsApp details revealed: shortlist or selection?
7. Can creators see other applicants or only applicant count?
8. Can agencies contact creators who have not applied?
9. What review rules prevent retaliation or fake reviews?
10. What happens when an agency misses the promised payment date?
11. Who moderates campaign communities during beta?
12. Which languages launch first: English, Tamil, or both?
13. What subscription features are valuable enough to charge for?

## 4. Open technical questions

1. Resolved 27 Dec 2026: separate NestJS API.
2. Supabase Auth only, or phone OTP through an Indian provider?
3. Supabase Realtime versus polling for community MVP?
4. Which hosting provider for API/worker?
5. Which region for web, API and database?
6. How are portfolio videos stored, transcoded and thumbnailed?
7. What analytics events are required from day one?
8. What backup/export schedule is used on the free tier?
9. When is Redis introduced?
10. What search implementation is needed after PostgreSQL full-text search?

## 5. Legal, finance and operations questions

- Terms of service and privacy policy
- Creator/agency verification documents
- GST, invoicing and tax treatment
- Payment collection and payout model
- Refunds, cancellations and disputes
- Content usage rights and licensing
- Data retention and deletion
- Consent for WhatsApp/email/push notifications
- Moderation and grievance process
- Child/minor creator policy, if applicable

These require qualified professional advice before commercial launch.

## 6. Risks

### Cold start

A marketplace needs both creators and campaigns. Mitigation: personally recruit supply and demand in one city/niche cluster.

### Off-platform leakage

Agencies and creators may move to WhatsApp after introduction. Mitigation: status tracking, reputation, community, deliverable approval and payment history inside Fusio.

### Low-quality or fake campaigns

Mitigation: agency verification, structured compensation, moderation and reporting.

### Payment disputes

Mitigation: clear payment terms, status history, reviews and eventually protected payments.

### Spam and harassment

Mitigation: controlled community access, rate limits, reporting, moderation and contact privacy.

### Free-tier limits

Mitigation: media outside database, pagination, caching, exports and defined upgrade triggers.

### UI inconsistency

Mitigation: complete UI kit first, semantic tokens, component reuse and design review.

## 7. Decision process

For every major decision, record:

- Date
- Decision
- Alternatives considered
- Reason
- Owner
- Review date or metric that could change the decision

## 8. Phase 0 decisions (approved 27 December 2026)

D1–D12 approved as recommended. Alternatives, context and consequences: [PHASE-0-PLAN.md](PHASE-0-PLAN.md) section 2. Phase 2 auth is Google and email; phone OTP later.

| 27 Dec 2026 | Build creator screens with sample data before the UI kit is complete (user request). Alternative: finish kit first. Consequence: components are added as screens need them; no data is saved. |

| 27 Dec 2026 | Community demo assumptions, accepted by the owner for the demo: any creator may join (no eligibility settings yet); announcements take no replies; Selected tab is hidden until selection. Alternatives: agency-set eligibility, replies on announcements, a locked tab. Consequence: the API rules must be settled before Phase 3. |

| 27 Dec 2026 | Start Phase 2 before the Phase 1 gate; the remaining Phase 1 items are postponed, not done. Alternative: finish Phase 1 first. Consequence: UI kit, PWA, shells and accessibility checks stay open. |
| 27 Dec 2026 | Contact details live in user_contacts, readable by the person and, once Selected, by that agency's owner, admin or member (not viewer). Alternative: viewers too. Confirmed 27 Dec 2026. |
| 27 Dec 2026 | Stand-in login: `x-dev-user` header naming a sample user, only with `DEV_LOGIN=1` and `NODE_ENV` explicitly development or test, listening on 127.0.0.1, with an in-memory database. Context: no auth provider or hosted database yet. Alternatives: local password login (throwaway work), a local PostgreSQL install. Consequence: nothing is saved across restarts; real login replaces it in step 5. |
| 27 Dec 2026 | Application rules added for the API: a full or past-deadline campaign takes no applications; agency members cannot apply to their own agency's campaigns; applicants keep read access to a campaign after it closes. Alternative: accept a waiting list when full. Full-campaign rule confirmed (below). |
| 27 Dec 2026 | Confirmed by the owner: an agency Viewer cannot see a selected creator's phone number, and a full campaign refuses new applications (no waiting list). |
| 27 Dec 2026 | Leave billing, polls, charts and map components until a screen needs them (approved by the owner). Alternative: the complete kit in Phase 1. Consequence: Phase 1 scope is smaller. |
| 27 Dec 2026 | The service worker stores only an offline page. Alternative: cache app pages. Consequence: nothing private is kept on the device; no offline browsing. |
| 27 Dec 2026 | Shared app components stay in `packages/ui` but take their styles from the app's `kit.css`. Context: the Tailwind versions did not match the kit and `kit.css` overrode their button text colour. Alternative: a second set of components in the web app. Consequence: `/ui-kit` also loads `kit.css`; other packages/ui components are not yet converted. |
| 27 Dec 2026 | The web app reaches the API through a `/api` rewrite and listens on 127.0.0.1 only. Alternative: cross-origin calls with CORS. Consequence: no phone testing over the network until real login; the rewrite is replaced before deployment. |
| 28 Dec 2026 | Filling the last spot sets other waiting applications to Closed (not Rejected), so they can apply again if a spot opens. Owners, admins and members get agency notifications; viewers do not. |

| 28 Dec 2026 | The stand-in login may use a hosted development database holding sample data only, still listening on 127.0.0.1. Database certificates are always checked for remote hosts. Alternative: encrypt without checking, which allows interception. Consequence: one certificate file to download. |

| 28 Dec 2026 | Sign-in starts with email and password, users added in the Supabase dashboard. Context: built-in email sending is limited. Google sign-in (approved earlier) follows. The browser session is kept by supabase-js in local storage, so a script injection could read it; review in step 6. |

| 28 Dec 2026 | Approved by the owner: web and API on Vercel (two projects), Supabase, Resend later, Cloudflare later. Alternatives: API on Render (sleeps when idle, no Mumbai region) or Google Cloud Run (card, more setup). Consequence: the API runs as a serverless function, so it uses the transaction pooler and the in-memory rate limit counts per instance. |
| 28 Dec 2026 | Proposed by Claude, awaiting the owner: paused campaigns are hidden and take no applications, but existing applications can still be selected and reviewed. Only the agency marks an accepted answer. Votes apply to questions only. Blocking hides two people's posts and replies from each other; agency staff cannot block or be blocked. Alternatives: freeze applications while paused; let the question's author accept; agency-level block that stops applying (in the UI kit). |

| 28 Dec 2026 | The API is built as an ES module and starts from `src/main.ts`. Context: Vercel could not `require()` the database package and picked `app.ts` as the entry. Alternative: build the packages as CommonJS. Consequence: relative imports end in `.js`; open technical questions 4 and 5 are resolved (Vercel, Mumbai). |

| 29 Dec 2026 | Proposed by Claude, awaiting the owner: reviews cannot be edited; the other side's comment shows only after your own review; averages show at once. Alternative: publish both together after a time limit. Consequence: an average can still reveal a rating, and there is no way yet to report or remove a review. |

| 29 Dec 2026 | Proposed by Claude, awaiting the owner: barter-only applications carry a zero quote and end at Approved, when both sides may review. Closing an agency is not blocked by approved barter work. Mixed pay works like paid, with a barter description. Alternative: a separate "Completed" status, or a step where the creator confirms the product was received. Consequence: whether the creator actually received the barter is not recorded. |

| 29 Dec 2026 | Decided by Claude at the owner's request: the payment record is public, shows on-time, late and overdue together, appears only after 3 results, and counts an unmarked payment as overdue 7 days after the due day. Alternatives: applicants only (hides risk until after applying); on-time figure only (misleading). Consequence: a new agency's first misses are not public, though the creator owed still sees the due date. Lawyer to check the public wording. Review after the first real payments. |
| 29 Dec 2026 | Decided by Claude at the owner's request: no separate "barter received" step. A creator posts content after receiving the item, and can cancel if it never arrives. Review if creators report missing items. |

| 29 Dec 2026 | Owner approved Cloudflare R2 for photos. Claude chose: private bucket with signed links (no domain needed), one photo per creator, resized in the browser. Alternatives: public bucket address; upload through the API. Consequence: the server checks size and type label but not the image itself, and agencies cannot report a photo. |
| 29 Dec 2026 | Claude chose: only members of an agency the creator applied to can report a photo, because only they see it. Alternative: check every photo before it shows. Consequence: a bad photo is visible until an admin acts; the creator is not told and can upload again. |
| 29 Dec 2026 | Claude chose: a cover can change after publishing, although campaign terms cannot, so existing campaigns can get one. It can be reported. Alternative: drafts only. Consequence: images show before any check; signed links change on each load, so browsers do not cache them. |
| 29 Dec 2026 | Claude chose (owner replied "next" to the listed option): script nonces set in proxy.ts, with every page rendered on request. Alternatives: keep inline scripts allowed (cheaper, weaker); Next.js experimental hash-based integrity (experimental, and does not cover the app's theme script by itself). Consequence: more Vercel function use and possibly slower first loads; review if either matters. |
| 29 Dec 2026 | Claude chose (owner asked Claude to pick the next task): Discover filters open in a bottom sheet below 768 px, the same width as the bottom menu; search words stay on the page; choices apply as they are made. Alternative: apply only on a button press. Consequence: the sheet's button only closes it. |
| 29 Dec 2026 | Claude chose: Discover is its own menu item and Home keeps its quick filters. Alternative: one combined page. Consequence: some filters appear on both. |
| 29 Dec 2026 | Creator profiles open to verified agencies only. Claude suggested it and the owner replied "next" without choosing, so confirm. Alternative: anyone with the link. Consequence: creators cannot share the profile outside Fusio agencies; there is no creator directory. |
| 29 Dec 2026 | Engagement numbers are typed in by creators and labelled self-reported. Alternative: read them from Instagram (no scraping is allowed). Consequence: agencies must check them on Instagram. |

| 29 Dec 2026 | Claude chose: retry keys only on creates that could make a second copy, stored per user for a day, with old rows cleared at the next keyed create. Alternatives: every write; a key saved in the same transaction as the work (stronger, but changes each service). Consequence: a server stop between saving the work and the answer can still allow a copy. |

| 29 Dec 2026 | Claude chose: error alerts from an hourly GitHub Actions check and GitHub's failure email, as it needs no new service. Alternatives: an error tracking service, or chat messages (new accounts). Consequence: alerts can be an hour or more late and carry no detail; open Admin to see the errors. |

| 29 Dec 2026 | Analytics starts as totals in Admin from our own tables (Claude suggested it, the owner replied to proceed). Alternative: a tracking service. Consequence: no visitor numbers or funnels; the privacy notice needs no change. |
| 29 Dec 2026 | Owner approved link previews for campaigns. Claude chose: text from what a signed-out visitor may see, with the app icon as the picture, because cover photo links are signed and expire. Alternative: a public image route for covers. Consequence: previews do not show the cover; search engines are still told not to index. |
| 29 Dec 2026 | Claude chose, under the owner's request to complete the app: Instagram ownership is checked by an admin reading a code in the creator's bio. Alternative: Meta's official API, which needs app review. Consequence: manual work per creator, and it shows control of the account on the day checked, not follower numbers. |
| 30 Dec 2026 | Claude chose, for the announced city and category work: one admin-managed list, used for campaign categories and creator niches. Areas stay free text. Removing a name keeps it on saved work. Alternative: separate niche list; renaming. Consequence: a rename means adding the new name, and old records keep the old one. |
| 30 Dec 2026 | Claude chose: server search for Admin lists only. Discover and Home still filter in the browser over up to 500 live campaigns. Alternative: move Discover filters to the API now. Consequence: revisit before live campaigns near 500. |
| 30 Dec 2026 | Claude chose, when the owner said to proceed: search engine setup built but off behind `SEARCH_INDEXING`. Alternative: wait until launch to build it. Consequence: launch needs one setting and a redeploy. || 30 Dec 2026 | Owner asked for admin take-down. Claude chose: close for good, keep work already agreed so creators can be paid or cancel, no undo and no reason text. Alternative: cancel agreed work too. Consequence: an admin should suspend the people involved separately if needed. |
| 30 Dec 2026 | Owner asked for Google sign-in with our logo and address. Claude chose: Google button with ID token, and Google as the only way to join until custom email exists. Alternative: redirect flow (shows the Supabase address) or a paid Supabase custom domain. Consequence: people without a Google account cannot join; the logo depends on Google accepting a vercel.app address. |
| 30 Dec 2026 | Claude chose, under "continue the app": featured campaigns as an admin switch, free, with no end date and no limit on how many. Alternative: a `featured_campaigns` table with dates and payment. Consequence: the admin turns it off by hand; a closed campaign drops from Home by itself; paid listings need dates and payments later. |
| 30 Dec 2026 | Owner asked for no native controls, role choice before sign-in, and UIkit standards in our theme. Claude chose: own controls and UIkit sizing without adding the library; "/" shows the choice while campaigns stay browsable without sign-in. Alternatives: add UIkit (second styling system, its own scripts); require sign-in to browse (breaks shared campaign links). Consequence: these controls are ours to maintain and test. |
| 30 Dec 2026 | Owner asked for a brand path. Claude chose: brands use the agency organisation and dashboard with no schema change. Alternative: an organisation type column. Consequence: brands and agencies cannot be told apart in data, and dashboard wording still says agency. |
| 30 Dec 2026 | Owner confirmed no platform fee today and gave joinfusio@gmail.com as the only contact address. Language filter left out because campaigns store no language. |
| 30 Dec 2026 | Owner approved: agencies and brands share one dashboard and permissions, with a stored type (migration 0040). |
| 30 Dec 2026 | Owner approved the Page 2 login/signup preview and an ink/cobalt/lime theme, replacing violet/coral. Google keeps its own rendered button because sign-in depends on it. Alternative: a custom button with redirect OAuth, which changes the auth flow. Consequence: that button is Google-sized, not the 56px one in the preview. The left-panel campaign is an illustration and labelled so. |
| 30 Dec 2026 | Owner asked for area and phone at business registration. Stored in a private `agency_contacts` table so the read role cannot see them. Alternative: columns on `agencies`, which that role can read. Consequence: run supabase/0041.sql before deploying; no admin screen shows them yet. |
| 30 Dec 2026 | Owner accepted for Page 5: "Verified business" only, with a payment record only when real data exists; "You fit" from followers, niche and area, with no distance; "What you will do" lists only deliverables, visit date, post-by date and usage rights; after applying, "You will be notified if you are shortlisted"; delivery days 1 to 90. Alternative: the preview's example claims. Consequence: the page shows less than the preview. |
| 30 Dec 2026 | Claude chose for Page 5: keep the shared header and floating bottom menu; disable Apply when all spots are filled (the API already refuses it); say phone and WhatsApp are shared on selection, not on shortlisting as one preview line said. Open: whether the header and menu should change to match the preview exactly. |
| 31 Dec 2026 | Owner asked for both themes to look finished and a Light/Dark/System choice. Claude added dark values to the light-only screens and kept the creator top header. The sidebar question is answered below. |
| 31 Dec 2026 | Owner asked for an official Instagram connection. Claude chose Meta Unified Login because new apps cannot use Instagram Login; synced figures are copied to the profile; tokens are encrypted; sync is manual. Alternative: background sync (needs a worker). Consequence: creators need a professional account and may be asked for a business portfolio. |
| 31 Dec 2026 | Owner said no left sidebar. Creators keep the top header on desktop. Agency and admin side menus are unchanged. |
| 31 Dec 2026 | Removed the `/ui-kit` route and the sample campaign data. Three title-to-address pairs stay in `apps/web/lib/campaign.ts`. Alternative: keep both. Consequence: campaign URLs are unchanged; there is no in-app component showcase. |
| 31 Dec 2026 | Icons are Phosphor (`@phosphor-icons/react`), and the `ui-kit/` folder is deleted. Alternative: Lucide, as the UI reset brief first said. Decided by the owner. |
| 2 Jan 2027 | Owner asked for creator consents and the business screens on the new primitives. Claude chose: applicant filters in a bottom sheet below 1024px; the campaign preview is the real creator card plus a short list of terms; monthly profit as rows; a confirm step before cancelling an invoice. Alternatives: filters inline; a separate preview design; keeping the upright bars; cancel on one press. Consequence: one more press to filter on a phone and to cancel an invoice. |
| 2 Jan 2027 | Owner asked to continue the redesign with PR mode and the invited PR sheets. Claude chose: reuse the business screens' layout pieces; keep the sheet as one table that becomes cards below 1024px, at full window width on desktop; rebuild the admin PR request queue too, as it shared the removed styles. Alternatives: a second set of PR styles; separate phone and desktop sheets; leave the queue on the old styles. Consequence: PR screens now look like the business screens. |
| 2 Jan 2027 | Owner sent creator screenshots to be fixed. Claude chose: on desktop the campaign page shows pay, dates, Share and Save only in the side card; phones and tablets keep them in the page. Alternative: keep both copies. Consequence: one place to read and act on desktop. |

## 2 January 2027 - creator-first visitor home, single-card log-in

- Context: owner screenshots; the home page was crowded on phone and log-in sold to people who had already joined.
- Alternatives: a creator/business switch, a campaign list as home, a role question first, tidying the old layout.
- Decision: creator-first home with businesses on /brand; log-in is one card with no role question.
- Consequence: older accounts with both roles land on the business side unless the address has ?as=creator.
