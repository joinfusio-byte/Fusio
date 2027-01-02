# UI/UX Design

> **Superseded in part (31 December 2026):** colours, type, shapes and navigation now follow the Lilac Peach design rules in `CLAUDE.md`, `packages/ui/src/tokens.css` and `ui-reset/PLAN.md`. Where this file differs, those win.

## 1. Experience principles

Fusio should feel like a professional creator marketplace, not another social-media clone.

Principles:

1. **Money and deadlines first:** compensation, location, deliverables and deadline are visible on campaign cards.
2. **Trust is visible:** verification, completed campaigns, ratings and payment behaviour appear where decisions are made.
3. **Fast application:** saved profiles make applying a short confirmation flow.
4. **Status without chasing:** creators and agencies always know the next step.
5. **Community with boundaries:** discussion is useful, controlled and connected to a campaign.
6. **Mobile-first creators, desktop-capable agencies:** creators primarily use phones; agencies need efficient desktop management.
7. **Consistency over novelty:** every screen reuses the UI kit.

## 2. Responsive layout strategy

Build one website with separate layouts by breakpoint. Do not build a separate `m.` website.

### Mobile: below 768px

- Single-column campaign cards
- Bottom navigation: Home, Discover, Communities, My Campaigns, Profile
- Filters in a bottom sheet
- Sticky primary action on campaign/application screens
- Large touch targets, minimum 44px
- Short forms split into clear steps

### Tablet: 768–1024px

- Two-column campaign grid where space allows
- Collapsible sidebar or compact navigation
- Wider cards and comparison panels

### Desktop: above 1024px

- Top header for creators and visitors; left sidebar for business and admin
- Main content area
- Right rail for deadlines, saved campaigns or recommendations where useful
- Tables, kanban and side-by-side comparison for agencies
- Multi-column forms with live campaign preview

## 3. Colour theme

Replaced on 30 December 2026 by ink, cobalt and lime (see docs/10 and docs/04). The table below is history.

Selected theme then: **Creator Violet + Coral Spark**.

| Token | Hex | Use |
| --- | --- | --- |
| Creator Violet | `#6C3CE9` | Primary actions, selected navigation, links, brand |
| Coral Spark | `#FF6B4A` | Highlights, deadlines, notifications, accents |
| Deep Ink | `#18122B` | Headings and primary text |
| Earn Green | `#12B76A` | Paid, selected, approved, payment completed |
| Soft Lavender | `#FAF9FF` | Light app background |
| Surface | `#FFFFFF` | Cards and panels |
| Muted text | `#6B7280` | Secondary text |
| Border | `#E7E2F5` | Dividers and card borders |
| Amber | `#F59E0B` | Barter, warning, pending attention |

Dark mode:

| Token | Hex |
| --- | --- |
| Background | `#100D1A` |
| Surface | `#1B1729` |
| Primary | `#8B5CF6` |
| Coral | `#FF7A5C` |
| Main text | `#F8F7FF` |
| Secondary text | `#B8B2CC` |

Use approximately 70% neutral background, 20% violet and 10% coral/green accents.

Use the violet-to-coral gradient only for logo, onboarding, featured campaigns and selected empty-state illustrations. Normal buttons remain solid violet.

## 4. Typography

- Headings: **Plus Jakarta Sans**, bold/extrabold
- Body and UI: **Inter**
- Prices and statistics: Inter with tabular numbers where available
- Avoid tiny text for essential campaign terms
- Maintain clear hierarchy between pay, campaign title, metadata and actions

## 5. Campaign card

A campaign card must show, without requiring a click:

```text
₹3,000–₹5,000 · Paid
New Restaurant Launch
Coimbatore · Food & Lifestyle
1 Reel + 2 Stories
5K–30K followers
Apply by 10 Jan · 12 applied
Verified agency · Usually pays within 15 days
[View campaign] [Apply]
```

Required hierarchy:

1. Compensation and paid/barter status
2. Campaign title
3. City/category
4. Deliverables
5. Eligibility
6. Deadline/applicant count
7. Agency trust signal
8. Primary action

## 6. Creator home

Sections:

- Paid campaigns near you
- Matching your niche
- Closing soon
- New verified agencies
- Saved campaigns
- Application updates

The home feed should not be a generic social feed. Every item should help the creator earn, apply, respond or complete work.

## 7. Campaign details

Include:

- Hero/brand visual
- Compensation panel
- Deliverables checklist
- Location and visit requirements
- Eligibility
- Timeline
- Usage rights
- Payment timeline
- Agency verification and reputation
- Community preview/access
- Sticky Apply and Discussion actions on mobile

Built 30 December 2026 to the approved Page 5 preview:

- Order: pay, deliverables, apply-by and spots; who posted and the trust record; fit; about; what you will do; requirements; terms and payment; business; community; report.
- Above 820px: a 360px sticky summary card (340px below 1100px) and no bottom bar. Otherwise: one column with pay and Apply fixed at the bottom.
- Apply is a dialog (full screen on phones) with form, guest, sent and applied views.
- Only stored data is shown. Payment record, rating, fit, visit date, post-by date and usage rights appear only when they exist. No distance, reply time or "identity checked" claim.
- The campaign community link is a row on the page, not a sticky action.

## 8. Application flow

Target completion time: under 30 seconds.

Steps:

1. Confirm saved profile
2. Enter/confirm quote
3. Confirm availability and delivery time
4. Add optional message
5. Choose community participation where applicable
6. Submit and see status tracker

Clearly state that contact details are not shared until the selection stage.

## 9. Creator profile

Show:

- Cover and avatar
- Name, handle, city and verification
- Niches and languages
- Followers, engagement and average views
- Portfolio
- Rate card
- Completed campaigns
- Rating and reviews
- Response time
- Invite/apply actions according to viewer role

Engagement and average views must be as prominent as follower count.

## 10. Campaign community

Tabs:

- Discussion
- Announcements/Updates
- Q&A
- Selected creators, when eligible

Post design includes author, role, niche, time, content, reactions, replies and agency answer highlighting.

Moderation controls must be available without making normal discussion feel policed.

## 11. Agency create campaign

Desktop layout:

- Structured form on the left
- Live creator-facing preview on the right
- Estimated matching creator count
- Draft autosave
- Publish validation with clear missing-field guidance

Mobile layout:

- Step-by-step form
- Preview before publish
- Sticky Continue/Publish action

## 12. Agency applicant management

Provide:

- Pipeline summary: Applied, Shortlisted, Selected, Content Submitted, Paid
- Table and kanban views
- Filters and sorting
- Creator comparison
- Portfolio preview
- Quote and availability
- Bulk actions with confirmation
- Status history

## 13. Status colours

- Paid/selected/approved/paid: green
- Barter/product-only: amber
- Closing soon: coral/red
- Verified: violet
- Applied: blue-grey
- Shortlisted: violet
- Rejected/closed: neutral grey
- Overdue/disputed: red with explanatory text

Colour must never be the only indicator; include a text label.

## 14. Accessibility

- WCAG AA contrast
- Visible focus states
- Keyboard navigation
- Semantic HTML and labels
- Minimum 44px mobile touch targets
- Error messages connected to fields
- Reduced-motion support
- Alt text for meaningful images
- Do not rely only on colour, icons or follower count

## 15. Mockups already designed

Visual mockups were created for:

- Desktop creator home
- Mobile creator home
- Mobile campaign community
- Agency applicant pipeline
- Creator profile
- Campaign details
- Application flow
- Agency create campaign
- Applicant comparison

These mockups establish direction. The UI kit is the reusable implementation source for all future screens.
