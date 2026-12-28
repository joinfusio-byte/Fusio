# Product Requirements Document

## 1. MVP objective

Prove that local creators and agencies will use Fusio to discover, apply for, manage and complete paid campaigns more effectively than through Instagram DMs and WhatsApp.

The MVP must support one complete vertical slice:

1. Creator creates a profile.
2. Agency creates a campaign.
3. Creator discovers and applies.
4. Creator joins the campaign community.
5. Agency shortlists, compares and selects creators.
6. Creator submits deliverables.
7. Agency approves deliverables.
8. Payment status is tracked.
9. Both sides can review the completed collaboration.

Real payment processing is not required in the first MVP.

## 2. Roles and permissions

### Creator

Can:

- Manage own profile, social accounts, portfolio and rate card
- Browse public campaigns
- Save campaigns
- Apply, withdraw and track applications
- Join eligible campaign communities
- Post/comment/react where permitted
- Submit deliverables for selected campaigns
- View payment status
- Review agencies after completed work
- Report campaigns, users and community content

Cannot:

- View other creators' private contact details
- Access selected-only spaces unless selected
- Edit agency campaigns or application decisions

### Agency member

Agency roles should include owner, admin and member/viewer permissions.

Can, according to agency role:

- Manage agency profile and team
- Create, edit, publish, pause and close campaigns
- View and filter applicants
- Shortlist, reject and select creators
- Compare creators
- Post announcements and answer community questions
- Review/approve/request changes to deliverables
- Update payment status
- Review creators after completed work

### Brand

Brands use the same organisation model as agencies, with brand-specific profile fields and verification.

### Admin

Can:

- Verify creators, agencies and brands
- Moderate campaigns, posts, comments and reports
- Suspend or restore accounts
- Manage cities, categories and featured campaigns
- View audit logs and platform metrics

All permissions must be enforced in the API. Hiding a button in the UI is not authorization.

## 3. Creator profile requirements

Required or progressive profile fields:

- Name and profile photo
- City and service areas
- Primary niches/interests
- Languages
- Bio
- Instagram handle and profile link
- Follower count
- Engagement rate
- Average views where available
- Primary content formats
- Portfolio links/items
- Starting rate/rate card
- Availability preferences
- Verification status
- Completed campaigns and rating

Profile completion should be progressive. A creator should be able to register quickly, then be prompted to complete the fields needed to apply for premium campaigns.

Instagram data must initially be manually entered or verified through an ownership process. Do not scrape Instagram. Official Meta access can be evaluated later.

## 4. Campaign requirements

Campaigns must use structured fields:

- Title
- Agency/brand
- Description and brief
- City and location type
- Category/niche
- Deliverables
- Compensation type: paid, barter/product, or mixed
- Minimum and maximum payment
- Product/service value where relevant
- Follower range
- Language requirements
- Visit required or remote
- Number of creators required
- Application deadline
- Visit/shoot dates
- Content posting deadline
- Usage rights
- Payment timeline
- Community eligibility settings
- Status: draft, published, paused, closed, completed, cancelled

Compensation must be visible on the campaign card. Creators should not need to open every campaign to discover whether it is paid, barter or unpaid exposure.

## 5. Discovery requirements

Creator home should prioritise:

- Campaigns matching niche and city
- Paid campaigns
- Closing soon
- New verified agencies
- Campaigns with available spots

Discover must support:

- Keyword search
- City filter
- Category/niche filter
- Paid/barter filter
- Budget range
- Follower-range fit
- Deadline sorting
- Saved campaigns
- Clear empty states with suggested filter changes

## 6. Application requirements

Applying should take under 30 seconds using the saved creator profile.

Application fields:

- Creator profile snapshot/reference
- Quoted price
- Available date
- Expected delivery time
- Optional message to agency
- Community join choice where applicable
- Terms/brief acknowledgement

Rules:

- One active application per creator per campaign, enforced in the database.
- Creator can withdraw before selection.
- Phone and WhatsApp stay hidden until Selected. The agency sees the quote at once; public profiles show only "from ₹X"; the full rate card opens after shortlisting. No direct messages in the MVP. Reviews ship in Phase 4.
- Every status change creates a notification and audit event.

Application status flow:

`Applied -> Shortlisted -> Selected -> Content Submitted -> Approved -> Paid`

Additional terminal or exception states:

- Rejected
- Withdrawn
- Closed
- Cancelled

## 7. Community requirements

Each campaign may have:

- Announcements
- Discussion
- Q&A
- Selected-creator private area

Features:

- Create post
- Comment/reply
- Reaction/upvote
- Agency answer highlighting
- Pin announcement
- Report content
- Moderation removal
- Slow mode or posting restrictions if abuse occurs
- Notifications for replies and announcements

Access is granted only through explicit join/application and eligibility rules.

## 8. Agency applicant management

Agency dashboard must provide:

- Pipeline counts by status
- Applicant table and/or kanban
- Filters by city, niche, followers, engagement, quote and rating
- Creator profile and portfolio preview
- Side-by-side comparison
- Bulk shortlist/reject where safe
- Selection confirmation
- Deliverable review
- Payment-status updates
- Export of selected creator list in a later phase

Comparison should highlight fit and value, not only follower count. Metrics include engagement, average views, quote, rating, completed campaigns, location and niche match.

## 9. Deliverables and payment status

Deliverable states:

- Not submitted
- Submitted
- Changes requested
- Approved
- Published/live
- Overdue

Payment states:

- Not due
- Due
- Processing
- Paid
- Overdue
- Disputed

The MVP records status and dates. It does not process or hold money. Razorpay, escrow and automated payouts are later decisions requiring legal, tax and operational review.

## 10. Notifications

Notify users for:

- Application received
- Shortlisted/selected/rejected
- Campaign announcement
- Community reply
- Deliverable submitted/approved/changes requested
- Payment due/paid/overdue
- Campaign closing soon
- Verification decision

Start with in-app notifications and email. WhatsApp and mobile push can be added after consent, cost and provider decisions.

## 11. Trust, safety and moderation

Requirements:

- Report user, campaign, post and comment
- Admin moderation queue
- Account suspension
- Verification badges with clear meaning
- Verified reviews only after completed collaboration
- Anti-spam rate limits
- OTP and login abuse protection
- Audit log for status, verification, moderation and payment changes
- Privacy controls for phone, WhatsApp and email

## 12. Success metrics

Initial marketplace metrics:

- Verified creators by city and niche
- Active agencies/brands
- Published paid campaigns
- Applications per campaign
- Application-to-shortlist rate
- Shortlist-to-selection rate
- Selected-to-completed rate
- Median time to first application
- Median time to selection
- Campaign completion rate
- Payment on-time rate
- Repeat agency rate
- Creator repeat-application rate
- Community participation per campaign

Vanity registration count alone is not a success metric.

## 13. MVP priority

Essential:

- Creator registration/profile/portfolio
- Agency registration
- Campaign creation
- Campaign feed/discovery
- Apply/interested action
- Campaign-specific discussions
- Agency dashboard
- Notifications
- Application and deliverable status

Later:

- Payment processing/escrow
- AI creator matching
- Advanced analytics
- Native mobile app
- Automated social-platform data sync
