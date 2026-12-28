# MVP Backlog and Acceptance Criteria

## 1. Epic: Foundation and UI kit

### Stories

- Set up monorepo and shared configuration.
- Create design tokens and themes.
- Build every UI-kit component and state.
- Create `/ui-kit` showcase.
- Build responsive desktop/mobile shells.
- Add CI, lint, typecheck, tests and build.

### Acceptance criteria

- UI kit covers foundations, primitives, patterns and domain components.
- Light/dark and desktop/tablet/mobile previews work.
- Components use semantic tokens.
- Keyboard focus and accessibility states are visible.
- No product screen is built with one-off styles.
- Lint, typecheck, tests and production build pass.

## 2. Epic: Authentication and profiles

### Stories

- Creator registration/login.
- Agency/brand registration/login.
- Role selection and onboarding.
- Creator profile, social accounts, portfolio and rate card.
- Agency profile and team members.
- Verification request/status.

### Acceptance criteria

- Users can access only their own private data.
- Agency permissions respect member role.
- Profile completion is visible and progressive.
- Public profile excludes private contact details.
- Invalid/expired sessions are handled clearly.

## 3. Epic: Campaign creation and discovery

### Stories

- Agency creates draft campaign.
- Agency previews creator-facing campaign.
- Agency publishes, pauses and closes campaign.
- Creator browses personalised home feed.
- Creator searches and filters campaigns.
- Creator saves campaigns.
- Public campaign page supports SEO/share metadata.

### Acceptance criteria

- Compensation, deliverables, city and deadline appear on cards.
- Drafts are not publicly visible.
- Filters return correct results and clear empty states.
- Feed uses cursor pagination.
- Campaign status transitions are validated.

**Status (27 Dec 2026): partly met in the API on sample data.** Drafts are hidden, lists use cursor pagination and campaign status changes are checked. Area filter only; screens are not connected.

## 4. Epic: Applications

### Stories

- Creator applies with quote, availability and message.
- Creator withdraws application.
- Creator tracks status.
- Agency filters and shortlists applicants.
- Agency compares creators.
- Agency selects/rejects applicants.
- Notifications are sent on status changes.

### Acceptance criteria

- Duplicate active applications are prevented by the database.
- Application can be completed in under 30 seconds with a saved profile.
- Contact details are hidden until policy allows disclosure.
- Invalid status transitions are rejected.
- Every status change is audited and notified.

**Status (27 Dec 2026): partly met in the API on sample data.** Duplicate applications, contact reveal and invalid transitions are enforced and tested. Status changes are audited; creators get a notification record, agencies do not. No availability or message field; screens are not connected.

## 5. Epic: Campaign community

### Stories

- Eligible creator joins campaign community.
- Agency posts announcements.
- Creators post, comment and react.
- Agency answers questions.
- Selected creators access private area.
- Users report inappropriate content.
- Admin moderates reported content.

### Acceptance criteria

- Non-members cannot access private community content.
- Public commenters are not auto-added.
- Agency announcements are visually distinct.
- Reports enter the moderation queue.
- Rate limits reduce spam.

**Status (27 Dec 2026): UI demo only; no criterion is met.** Join, private areas, announcement styling and report are shown with sample data; enforcement, moderation queue and rate limits need the API.

## 6. Epic: Deliverables and payment status

### Stories

- Selected creator submits deliverable link/file.
- Agency approves or requests changes.
- Creator marks content live.
- Agency updates payment status and due date.
- Both sides view history.
- Completed collaboration enables reviews.

### Acceptance criteria

- Only selected creators can submit deliverables.
- Only authorised agency members can approve.
- Changes-requested feedback is visible to the creator.
- Payment status history is preserved.
- Reviews cannot be created before completion.

## 7. Epic: Notifications

### Stories

- In-app notification centre.
- Email for important status changes.
- Read/unread state.
- Notification preferences.

### Acceptance criteria

- Application, selection, deliverable and payment events create notifications.
- Users receive only their own notifications.
- Duplicate notifications are avoided for retried operations.
- Email failures do not roll back marketplace actions.

## 8. Epic: Admin and moderation

### Stories

- Verify creators and agencies.
- Review reports.
- Suspend/restore users.
- Moderate campaigns/posts/comments.
- Manage cities/categories/featured campaigns.
- View audit logs and basic metrics.

### Acceptance criteria

- Admin actions require admin role.
- Moderation actions are audited.
- Suspended users cannot perform restricted actions.
- Verification badge meaning is documented in UI.

## 9. Non-functional acceptance criteria

### Performance

- Campaign feed is paginated.
- Images are compressed and CDN-served.
- API responses select only required fields.
- No obvious N+1 query patterns in critical flows.

### Accessibility

- WCAG AA contrast.
- Keyboard navigation and visible focus.
- Form labels and error associations.
- Minimum 44px mobile touch targets.
- Reduced-motion support.

### Security

- API authorization on every protected endpoint.
- Secrets outside Git and browser bundles.
- Upload validation and signed private-file access.
- Rate limits on auth, applications and posting.
- Audit logs for sensitive actions.

### Reliability

- Database migrations are repeatable.
- Seed data is separate from production.
- Backup/export and restore procedure is tested before paid launch.
- Error monitoring is configured.
- Free-tier usage and upgrade triggers are monitored.

## 10. Definition of done

A feature is done only when:

1. Product behaviour matches the PRD.
2. UI uses approved UI-kit components/tokens.
3. Desktop, tablet and mobile layouts are verified.
4. Light and dark themes are verified.
5. Loading, empty, error and permission states exist.
6. API authorization and validation are implemented.
7. Tests cover critical logic and user journey.
8. Lint, typecheck, tests and build pass.
9. Documentation is updated.
10. Known limitations are reported honestly.

## 11. Status (28 December 2026)

This replaces the dated status notes above. "Built" means code exists, not that every criterion is verified.

| Epic | Built | Missing |
|---|---|---|
| Foundation and UI kit | Shared shell, themes, components in use, `/ui-kit` | Complete component set, `packages/config` |
| Sign-in and profiles | Email sign-up, sign-in and password reset (not yet tried live), creator profile, agency registration and verification | Google sign-in, social accounts, portfolio, rate card, team invites, creator verification |
| Campaigns | Draft, edit, publish, pause, close, save, search and filters | Server-side filters, share previews and SEO, preview before publishing to be re-checked |
| Applications | Apply, withdraw, track, shortlist, select, reject, in-app notifications | Agency compare and filters |
| Community | Join, posts, replies, announcements, votes, accepted answer, report, block | Removing or reporting replies, private selected area to be re-checked |
| Deliverables and payment status | Submit, ask for changes, approve, mark paid | Mark content live, due dates, reviews |
| Notifications | In-app list and read state | Email, preferences |
| Admin | Verify agencies, handle reports | Suspend users, manage cities and categories, view audit logs |

## 12. Code checked against the docs (29 December 2026)

Found by reading the code, updated as items were built. Adds to section 11. Account deletion, draft privacy notice and terms, and a Content-Security-Policy are now built.

| Area | Gap against docs 01-07 |
|---|---|
| Creator profile | Languages built (untested). Photo built and tried live; photo reporting built (untested). Campaign cover and agency logo built (untested). Engagement built, self-reported (untested); portfolio is links only; agency-only profile built (untested) |
| Campaign | City, visit date and posting date built (untested). Barter and mixed pay built (untested), usage rights and payment days built (untested) |
| Discovery | Main, saved, notification and deliverable lists load up to 500 (the last three untested); filtering is in the browser. Home feed puts profile matches first (untested). Discover page built (untested), with a filter sheet on phones (untested), applicant count and agency paid count built (untested) |
| Applications | Delivery time and terms acceptance built (untested). Bulk shortlist and reject built (untested). Filters and comparison cover up to 500 applicants |
| Agency | Team invite links built (untested). Agency dashboard and agency profile built (untested) |
| Community | Reply reporting and removal, and announcement and reply notifications, built 29 December 2026 (untested) |
| Trust and admin | Review reporting and removal built (untested). Payment record built (untested). Suspension from reports built (untested). Admin lists the last 50 actions (untested). No catalogue views |
| Platform | Retry keys on creates built (untested). Hourly error alert and Admin totals built (untested). No OpenAPI, general file uploads, visitor analytics, `packages/config`, or tested backups. Rate limit is per instance |

On 29 December 2026 the owner ran, on Windows: lint, typecheck, tests (35 passed), build and browser tests (119 passed, 5 skipped). API tests for account deletion, portfolio, rates and reviews are written (not yet run). Applicant filters and comparison have tests (browser test passed). No automated test covers the Instagram and description fields. The follower limit is covered by an API test.
