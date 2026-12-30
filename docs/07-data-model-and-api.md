# Data Model and API

> 30 December 2026: `GET /me` agencies include `verified` (boolean). `GET /agencies/:agencyId/campaigns` items also include area, deadline, minPaise, maxPaise, payType, barter, deliverables, city, visitOn, postBy and payWithinDays.

## 1. Core entities

### users

- id
- auth_provider_id
- email
- phone
- display_name
- avatar_url
- primary_role
- status
- created_at, updated_at, deleted_at

### creator_profiles

- id
- user_id
- handle
- city_id
- bio
- primary_niche
- languages
- follower_count
- engagement_rate
- average_views
- starting_rate
- verification_status
- profile_completion
- rating_average
- completed_campaign_count

### creator_social_accounts

- id
- creator_profile_id
- platform
- handle
- profile_url
- follower_count
- engagement_rate
- average_views
- ownership_verified_at
- last_updated_at

### creator_portfolio_items

- id
- creator_profile_id
- media_type
- media_url/object_key
- external_url
- title
- category
- sort_order

### agencies

- id
- name
- slug
- organisation_type: agency or brand
- city_id
- logo_url
- website_url
- description
- verification_status
- rating_average
- average_payment_days
- subscription_plan

### agency_members

- id
- agency_id
- user_id
- role: owner, admin, member, viewer
- invited_at, joined_at

### campaigns

- id
- agency_id
- title
- slug
- description
- brief
- city_id
- category_id
- location_type
- compensation_type
- payment_min, payment_max
- product_value
- follower_min, follower_max
- creators_required
- application_deadline
- visit_start_at, visit_end_at
- posting_deadline
- usage_rights
- payment_terms_days
- community_eligibility
- status
- published_at, closed_at

### campaign_requirements

- id
- campaign_id
- requirement_type
- requirement_value
- is_required

### applications

- id
- campaign_id
- creator_profile_id
- quoted_amount
- available_date
- delivery_days
- message
- status
- contact_revealed_at
- submitted_at
- status_changed_at

Unique constraint: one active application per creator per campaign. Historical withdrawn/rejected handling must be defined in the schema design.

### campaign_members

- id
- campaign_id
- user_id
- membership_type: applicant, joined, selected, agency, admin
- joined_at
- removed_at

### community_posts

- id
- campaign_id
- author_user_id
- post_type: discussion, announcement, question
- body
- is_pinned
- accepted_answer_comment_id
- moderation_status
- created_at, updated_at, deleted_at

### community_comments

- id
- post_id
- author_user_id
- parent_comment_id
- body
- moderation_status
- created_at, updated_at, deleted_at

### post_reactions

- id
- post_id or comment_id
- user_id
- reaction_type

Unique constraint per user/target/reaction.

### deliverables

- id
- application_id
- deliverable_type
- submitted_url/object_key
- status
- agency_feedback
- submitted_at
- approved_at
- published_at

### payments

- id
- application_id
- amount
- currency
- status
- due_at
- paid_at
- external_reference
- notes

MVP payment records track status only; they do not prove money moved through Fusio.

### reviews

- id
- campaign_id
- application_id
- reviewer_user_id
- reviewee_type
- reviewee_id
- rating
- body
- created_at

Reviews are allowed only after completed collaboration.

The other side's review shows only after your own. A review an admin removed still counts as your own: it cannot be written again, and you still see theirs.

### notifications

- id
- user_id
- type
- title
- body
- entity_type, entity_id
- read_at
- created_at

### reports

- id
- reporter_user_id
- target_type, target_id
- reason
- details
- status
- reviewed_by
- reviewed_at

### subscriptions

- id
- agency_id
- plan
- status
- current_period_start
- current_period_end
- external_reference

### audit_logs

- id
- actor_user_id
- action
- entity_type, entity_id
- before_state
- after_state
- ip_address/user_agent where legally appropriate
- created_at

## 2. Supporting entities

- cities
- categories/niches
- languages
- saved_campaigns
- campaign_views or analytics events
- verification_requests
- featured_campaigns
- notification_preferences
- media_assets

## 3. API design principles

- REST API with OpenAPI documentation
- Shared Zod request/response schemas
- Cursor pagination for lists
- Consistent error envelope
- Idempotency keys for important create/status operations where retries could duplicate work
- Authorization checked in domain services
- Audit events for status and moderation changes
- No private contact fields in public creator responses

Example error shape:

```json
{
  "error": {
    "code": "APPLICATION_ALREADY_EXISTS",
    "message": "You have already applied to this campaign.",
    "details": {}
  }
}
```

## 4. Indicative endpoints

### Auth/profile

- `GET /me`
- `PATCH /me`
- `GET /creators/:handle`
- `PUT /me/creator-profile`
- `POST /me/creator-profile/social-accounts`
- `POST /me/creator-profile/portfolio`

### Campaign discovery

- `GET /campaigns?city=&category=&paidOnly=&cursor=`
- `GET /campaigns/:slug`
- `POST /campaigns/:id/save`
- `DELETE /campaigns/:id/save`

### Applications

- `POST /campaigns/:id/applications`
- `GET /me/applications`
- `POST /applications/:id/withdraw`
- `GET /agencies/:id/campaigns/:campaignId/applications`
- `PATCH /applications/:id/status`

### Agency campaigns

- `POST /agencies/:id/campaigns`
- `PATCH /campaigns/:id`
- `POST /campaigns/:id/publish`
- `POST /campaigns/:id/pause`
- `POST /campaigns/:id/close`
- `GET /agencies/:id/dashboard`

### Community

- `POST /campaigns/:id/join`
- `GET /campaigns/:id/community/posts`
- `POST /campaigns/:id/community/posts`
- `POST /community/posts/:id/comments`
- `POST /community/posts/:id/reactions`
- `POST /reports`

### Deliverables/payments

- `POST /applications/:id/deliverables`
- `PATCH /deliverables/:id/review`
- `PATCH /applications/:id/payment-status`

### Notifications/admin

- `GET /me/notifications`
- `POST /me/notifications/:id/read`
- `GET /admin/reports`
- `PATCH /admin/reports/:id`
- `PATCH /admin/verifications/:id`

## 5. Permission checks

Every endpoint must verify:

1. User is authenticated where required.
2. User has the required role.
3. User belongs to the relevant agency where applicable.
4. User owns or is eligible for the target resource.
5. Resource status allows the transition.
6. Private fields are excluded unless policy allows disclosure.

## 6. Status transition rules

Application transitions must be validated centrally. Examples:

- Applied can become Shortlisted, Rejected or Withdrawn.
- Shortlisted can become Selected, Rejected or Withdrawn.
- Selected can become Content Submitted or Cancelled.
- Content Submitted can become Approved or return for changes through deliverable review.
- Approved can become Paid when payment status is completed.

Invalid transitions return a clear API error and do not mutate state.

- Applied or Shortlisted become Closed when the campaign closes or fills.
- Selected or Content Submitted can become Cancelled by either side, with a reason.
- Changes requested is a deliverable state; Published is deliverable only; Overdue is computed.
- Reapply is allowed after Withdrawn while open, not after Rejected. Barter-only work ends at Approved.

## 7. Indexing

Initial indexes should cover:

- campaigns(city_id, status, application_deadline)
- campaigns(category_id, status, published_at)
- campaigns(agency_id, status)
- applications(campaign_id, status)
- applications(creator_profile_id, status)
- community_posts(campaign_id, created_at)
- notifications(user_id, read_at, created_at)
- creator_profiles(city_id, primary_niche)
- agency_members(user_id, agency_id)

Add indexes based on real query plans as usage grows; do not index every column blindly.

## Implemented so far (packages/db)

users, user_contacts (new), creator_profiles, agencies, agency_members, campaigns, applications, application_status_history, audit_logs. Status changes go through changeStatus; Paid is set only by markPaid, together with its payment record. Campaigns have no slug or city yet. Campaign status is draft, published, paused or closed. Also campaign_members, community_posts, community_comments, reports, deliverables, payments and notifications, with simplified columns (accepted answer is a flag on community_comments; post_votes holds question votes; user_blocks holds blocks; no reactions yet). Everything else in this document is still planned. Row rules use `app.user_id` with the restricted role `app_user`.

## Implemented endpoints (apps/api)

Deployed with Supabase sign-in and database. The stand-in login and in-memory sample data are for local development only. Request contracts are in `packages/types`. Money is integer paise. Lists take `?cursor=&limit=` (default 20, max 50) and return `{ items, nextCursor }`.

| Endpoint | Who | Notes |
| --- | --- | --- |
| `GET /me` | signed in | Name, creator profile, agency roles |
| `GET /me/applications` | signed in | Own applications, newest first |
| `GET /campaigns?area=` | anyone | Published and not past deadline |
| `GET /campaigns/:id` | anyone | Drafts: agency members. Closed: agency members and applicants |
| `POST /agencies/:agencyId/campaigns` | owner, admin, member | Creates a draft |
| `PATCH /campaigns/:id` | owner, admin, member | Drafts only |
| `POST /campaigns/:id/publish` | owner, admin | Draft to published |
| `POST /campaigns/:id/close` | owner, admin | Applied and Shortlisted become Closed |
| `POST /campaigns/:id/applications` | creator | `{ quotePaise }` only; availability and message are not stored yet |
| `GET /agencies/:agencyId/campaigns/:campaignId/applications` | any agency role | Oldest first; phone from Selected, never for viewers |
| `POST /applications/:id/withdraw` | that creator | |
| `PATCH /applications/:id/status` | agency; either side for Cancelled | Shortlisted, Selected, Rejected, Cancelled |

Status codes: 400 invalid input (`details.fields`), 401 not signed in, 403 role or profile missing, 404 missing or not visible to you, 409 not allowed in the current state, 422 rule broken. `PATCH /applications/:id/status` answers 409 `INVALID_TRANSITION` for an agency role that may not make that move.

Not built: `GET /campaigns/:slug`, server-side category/city/paidOnly filters (the home screen filters the first 50 results), agency dashboard, OpenAPI.

Step 4d: /home, /campaigns/[slug], /my-campaigns and /agency/applicants call these endpoints. Missing for them: category, deliverables, follower range, engagement, availability, message and an agency campaign list.

Step 4e: `applications.available_on` and `message`; GET `/me/notifications`; POST `/me/notifications/read`; GET `/agencies/:id/campaigns`. Deliverable and payment changes notify only through application status.

Step 4f: GET /me/deliverables, GET /agencies/:agencyId/deliverables, POST /applications/:id/deliverables, PATCH /deliverables/:id/review, POST /applications/:id/paid. `deliverables.note` added.

Step 5c: with `SUPABASE_URL` set and `DEV_LOGIN` off, the API takes `Authorization: Bearer <Supabase access token>` (ES256 or RS256, audience `authenticated`, anonymous users refused). The token's `sub` is `users.id`; the row is created on first sign-in. The name comes from `user_metadata.full_name`, otherwise "New user"; the email is not used. A new user has no creator profile or agency.

Step 5d part 1: `PUT /me/creator-profile` (signed in) takes `name`, `area`, `niche`, `followers` and `phone`, and creates or replaces the caller's own profile. `GET /me` also returns the caller's own `phone`. No new migration.
Step 5d part 3: campaigns have category, deliverables, minFollowers and maxFollowers (migration 0010). GET /me/saved; PUT and DELETE /me/saved/:campaignId (signed in, own rows only).
Step 5d part 4: GET /me/communities; GET /campaigns/:id/community; POST /campaigns/:id/join and /posts; POST /posts/:id/comments and /report; PATCH /posts/:id (agency: pinned, removed). Migration 0011.
Step 5d part 5: POST /agencies; GET /admin/queue; POST /admin/agencies/:id/verify and /admin/reports/:id (platform admins only). Publishing needs a verified agency. Migration 0012.

Added 28 December 2026 (automated tests pass; not yet tried by hand on the live app):

| Endpoint | Who | Notes |
| --- | --- | --- |
| `POST /campaigns/:id/pause`, `/resume` | owner, admin | Paused: hidden, no applications or new community members. Resume needs a future or same-day deadline |
| `PUT /posts/:id/vote` | community member, agency (not Viewer) | `{ value: -1, 0 or 1 }`, questions only |
| `PATCH /comments/:id` | agency (not Viewer) | `{ accepted }`, one per question |
| `POST /posts/:id/block`, `/comments/:id/block` | creator side | Hides both people from each other; agency staff excluded |
| `GET /me/blocks`, `DELETE /me/blocks/:userId` | signed in | Own list; unblock |

## Account deletion
`DELETE /me` removes personal details and the sign-in, and keeps the `users` row (`deleted_at`) so shared records stay consistent. Agency owners are refused (`AGENCY_OWNER`).

## Instagram, description, follower limit
`creator_profiles.instagram` (self-reported, not verified) and `campaigns.description`. Applying outside `min_followers`..`max_followers` returns `NOT_ELIGIBLE`.

## Reviews
`POST /applications/:id/review` `{ rating, comment? }`, only when Paid, once per side. Table `reviews`. Comments are returned only to the reviewed side, after it has reviewed.

## Portfolio and rate card
Columns on `creator_profiles`: `bio`, `portfolio` (https links, one per line, up to 5), `reel_paise`, `story_paise`, `post_paise`. Used instead of the planned portfolio table until uploads exist.

Moderation (migration 0018): POST /comments/:id/report; DELETE /comments/:id (agency); POST /applications/:id/review/report (the reviewed side only). `reports` targets exactly one post, reply or review. Removed replies and reviews keep their row with `removed_at`; removed reviews do not count in ratings.

GET /me/export returns the signed-in person's data as JSON. DELETE /agencies/:id (owner only) closes live campaigns, rejects or cancels open applications and removes members; refused with AGENCY_UNPAID while approved work is unpaid. The agency row is kept.

Migration 0020: `campaigns.city`, `visit_on` and `post_by`, all optional; the posting date cannot be before the visit date.

Migration 0021 `agency_invites`: GET /agencies/:id/team; POST /agencies/:id/invites (owner: admin, member, viewer; admin: member, viewer); DELETE /agencies/:id/members/:userId; POST /invites/accept. Links are single use, last 7 days and store only a token hash.

Migration 0022 `users.suspended_at`: POST /admin/reports/:id/suspend and /admin/users/:id/unsuspend. The stand-in login applies this too. A suspended account can read, export and delete itself; other changes return 403 SUSPENDED.

Migration 0023: `campaigns.usage_rights`, `pay_within_days`; `applications.delivery_days`, `terms_accepted_at`. Applying to a campaign with terms needs `acceptedTerms`, else TERMS_REQUIRED.

PUT /agencies/:id/profile (owner, admin): about and website, shown on GET /campaigns/:id. Migration 0024.
POST /agencies/:id/report (signed in, not a member). reports.agency_id, migration 0025.

Migration 0027: `campaigns.pay_type` (paid, barter, mixed) and `barter` (what the creator receives, required unless paid). Barter has zero `min_paise` and `max_paise`, and its applications have `quote_paise` 0 (`QUOTE_REQUIRED` for others). Barter work ends at Approved: no mark-as-paid, reviews allowed then.

Payment record (no migration): due day is the Approved day in India plus `campaigns.pay_within_days`. `GET /campaigns/:id` returns `payments` `{ onTime, late, overdue }` for the agency, or null below 3 results (unpaid counts as overdue 7 days after the due day); deliverable lists return `payBy` while cash is owed. "Paid" means the agency marked it.

Photos (migration 0028, `creator_profiles.photo_at`): `POST /me/photo/upload` `{ size }` (max 500000) returns a 5 minute signed PUT link for a JPEG; `PUT /me/photo` confirms; `DELETE /me/photo` removes. Object key `creators/<userId>.jpg`. `GET /me` returns `photos` (on or off) and `creatorProfile.photoUrl`; applicants carry `photoUrl`. View links last 1 hour.

Photo reports (migration 0029, `reports.photo_of`): `POST /applications/:id/photo/report` `{ reason }`, for members of the campaign's agency. `GET /admin/queue` returns kind `creator photo` with `photoUrl`; removing clears `photo_at` and deletes the object.

Covers and logos (migration 0030: `campaigns.cover_at`, `agencies.logo_at`, `reports.cover_of`): `POST .../upload` `{ size }`, `PUT` and `DELETE` on `/campaigns/:id/cover` (owner, admin, member) and `/agencies/:id/logo` (owner, admin). `POST /campaigns/:id/cover/report`. Objects `campaigns/<id>.jpg` and `agencies/<id>.jpg`. Campaign reads return `coverUrl` and `logoUrl`.

Creator profile: `GET /creators/:id` (`me` for your own), for members of a verified agency or the creator. `POST /creators/:id/photo/report`. Applicants carry `creatorId`.

Engagement (migration 0031): `creator_profiles.avg_views`, `engagement_rate` (0 to 100), both optional and self-reported; sent as `avgViews` and `engagementRate`.

Retry protection (migration 0032, `idempotency_keys`): `POST /agencies`, `/agencies/:id/campaigns`, `/campaigns/:id/posts`, `/posts/:id/comments` and `/applications/:id/deliverables` accept an optional `Idempotency-Key` header (a UUID), per user, kept about a day. The same key and body returns the first answer; a different body gives 422 `KEY_REUSED`; a repeat while the first is running gives 409 `REQUEST_IN_PROGRESS`. A failed request frees the key. Other writes rely on database rules; invite links are not covered.

`GET /admin/queue` also returns `counts` (platform admins only). `GET /health/errors` returns 503 if a server error was recorded in the last 2 hours.

Live post link (29 December 2026): `POST /applications/:id/live` with `{ url }`, by the creator once the latest deliverable is approved (status Approved or Paid). Stored in `deliverables.live_url` and `live_at`.

Admin lists (29 December 2026): `GET /admin/users`, `/admin/agencies`, `/admin/campaigns`, platform admins only, with `cursor` and `limit`. No contact details.

Instagram check (29 December 2026): `POST /me/instagram-check` by the creator, `POST /admin/instagram/:userId` with `{ handle, approve }` by a platform admin. `creator_profiles.ig_requested` and `ig_verified` hold usernames; a creator is verified only while `ig_verified` equals `instagram`.

Cities and categories (30 December 2026, migration 0035 `list_options`): `GET /options` (anyone) returns `{ categories, cities }`. `POST /admin/options` and `/admin/options/remove` take `{ kind, name }`, platform admins only. "Other" is built in. A new choice of a category, niche or city must be listed (`UNKNOWN_CATEGORY`, `UNKNOWN_CITY`); a saved value stays after its name is removed.

Admin lists also take `q` (up to 80 characters): user or agency name, or campaign title or agency name.

Campaign take-down (30 December 2026, migration 0036 `campaigns.removed_at`): `POST /admin/campaigns/:id/remove`, platform admins only, for any campaign that is not a draft. It closes the campaign and waiting applications, notifies the agency and agreed creators (`campaign.removed`), and stops new community posts and replies. There is no undo.

Featured campaigns (30 December 2026, migration 0037 `campaigns.featured_at`): `POST /admin/campaigns/:id/feature` with `{ featured }`, platform admins only. Only a published campaign can be featured. Campaign responses carry `featured`; Home lists featured campaigns first and cards show a "Featured" label. No end date and no payment. The `featured_campaigns` table planned above is not used.

Launch limits (30 December 2026, migration 0038 `launch_limits`): `POST /admin/limits` with `{ kind, max }`, platform admins only. `GET /admin/queue` also returns `limits`. A first creator profile or a new agency is refused with `PLACES_FULL` when the limit is reached.

## Agency contact details
`agency_contacts` (agency_id, area, phone) is private and used for verification. `POST /agencies` accepts optional `area` and `phone`. Removed when the agency is closed.

## Circles
Tables circles, circle_members and campaign_circles; community_posts now has campaign_id or circle_id (exactly one). Routes: GET /circles, GET /circles/:slug (both open to visitors), POST and DELETE /circles/:id/join, POST /circles/:id/posts, GET /campaigns/:id/circles, POST /admin/circles, DELETE /admin/circles/:id. Campaign create and update take circleIds (up to 3).

## Batch 3 tools (migration 0046)
- creator_profiles.kit_code (unique, empty means off) and table invoices (row level security on, no read-role grant).
- GET /me/passport; GET, POST, DELETE /me/kit; POST /me/kit/new; GET, POST /me/invoices; GET /me/invoices/:id; POST /me/invoices/:id/cancel.
- GET /kits/:code is public.
