# Batch 2 proposal - PR role and shortlist sheet

Status: approved 31 December 2026. Written, not run. The agency or brand owner or admin invites the PR. If the creator asks a different price, both are shown and approval is needed again.

## Conflicts and smallest fixes
1. One account has one role (creator or agency). Fix: a PR signs in with Google and accepts a per-campaign invite link. That account has no creator profile and no agency. Profile save, agency creation and team join must refuse a PR account, and /welcome must send it to /pr.
2. An application needs a Fusio creator profile. Instagram-only rows cannot become applications. They show "Needs to join Fusio".
3. A Selected application needs the creator to apply, give a quote and accept terms. Fix: on confirm, a creator with an active application moves to Selected (through Shortlisted, with history). Others show "Waiting for creator to apply" and a Fusio creator is notified. Nobody is applied for without consent.
4. Campaigns have no total budget. Fix: budget on the PR assignment, entered by the agency or brand.
5. Published campaigns cannot be edited. Fix: PR on/off is its own action, not part of draft editing.
6. Spots are limited. Confirm cannot exceed them, and filling the last spot closes everyone still waiting. Say so before confirming.
7. Excel: CSV that opens in Excel. No new library. Cells starting with = + - @ are escaped.
8. Creator privacy: no browsing. PR looks up one exact Instagram username. No phone numbers. An admin-checked match links by itself; otherwise PR chooses or adds unlinked.
9. Instagram-only rows hold details of people who have not joined. The privacy notice needs a paragraph and a lawyer check.

## Database (packages/db/supabase/0044.sql, run before pushing)
- campaigns.pr_on boolean, default false.
- pr_assignments: campaign, PR user (empty until accepted), hashed invite token, expiry, commission in basis points (0 to 10000), budget in paise, removed date. One live assignment per campaign.
- pr_rows: campaign, optional creator, Instagram ID, name, link, followers, avg views, niche, area, quote in paise, notes, decision (draft, sent, approved, rejected), review comment, added by, dates. Unique per campaign by Instagram ID and by creator.
- Rows belong to the campaign, so replacing the PR keeps the sheet. Row rules on for both tables.
- Linked rows read profile figures live ("Self-reported" or "Checked by Fusio"). Unlinked figures show "Entered by PR".
- audit_logs as it is: who, what, when. Old values are not kept.

## Permissions (checked by the API)
| Action | Owner, admin | Member, viewer | Assigned PR | Others, creators |
| --- | --- | --- | --- | --- |
| PR on/off, invite, remove, commission, budget | yes | no | no | no |
| See sheet, export | yes | yes | yes | no |
| Add, edit, remove rows, send for approval | no | no | yes | no |
| Approve, reject, comment, confirm | yes | no | no | no |

Strangers get "not found". Suspended accounts are read only. A removed PR loses access at once.
Changing the quote of an approved row returns it to draft. Confirmed rows are locked.
Account deletion and agency closing clear invites, notes and access.

## Screens
- Create campaign and Your campaigns: "PR help: No PR / Assign PR". "PR shortlist" button when on.
- Agency or brand, /agency/pr/[campaignId]: invite link, commission %, budget, approved total against budget, per row Approve, Reject, Comment, then Confirm selection.
- PR, /pr/join and /pr: accept invite, list of campaigns.
- PR sheet, /pr/[campaignId]: cards on a phone, table on a wide screen, status on every row, Add creator, Send for approval, Export, totals.

## Tests
- Database: each permission row, stranger and removed PR, duplicates, totals and commission rounding, approval reset, confirm with no spots, confirm with and without an application, draft, paused and No PR campaigns, account deletion.
- API: validation, invite used twice or expired, CSV escaping.
- Browser: invite, add, send, approve, confirm at desktop and phone; accessibility on the three new screens.
- Existing tests must pass unchanged.

## Out of scope
One login with many roles, auto-DM, other talent roles, escrow or money movement.

## Owner decisions needed
A. PR joins by invite link (fix 1).
B. Commission is added on top of the quote and counts against budget (recommended), or is inside the quote.
C. Confirm works as in fix 3.
D. CSV is enough for Excel.
