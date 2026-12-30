# Batch 3 proposal - Work Passport and creator tools

Status: approved and written (31 December 2026), not run. Differences: invoices also store from_name, so a profile name change cannot alter an invoice; the PR sees no rating on the sheet.

## Work Passport (no new table)
One stamp per completed campaign: paid work at Paid, barter work at Approved. Stamps are read from existing records, so they cannot be typed in or edited.
- Stamp: brand, city, deliverable, paid on time or late (cash only), rating, live link.
- Summary: completed, on-time %, average rating, cities. A figure with no data shows as "No data yet", never zero or 100%.
- Ratings follow the same visibility rules as today.
- Shown to the creator, on the agency's creator view, and as a short summary on linked PR sheet rows.

## Media kit
A public page at /kit/<code> with name, photo, niche, area, followers (self-reported or checked, labelled), "rates from", passport summary and portfolio. No phone number.
- New column creator_profiles.kit_code (empty by default, unique). Empty means off.
- The creator turns it on, copies or shares it, and can turn it off or make a new link.

## Invoice
New table invoices: id, creator_id, application_id (optional), number (1, 2, 3 per creator), bill_to, description, amount_paise, gstin (optional), gst_bps (optional), issued_on, cancelled_at.
- Listed in the profile. Print view; "Save as PDF" comes from the browser, so no new library.
- An invoice cannot be edited after it is made. It can be cancelled and remade.
- No payment link and no paid status. The marked-paid record stays as it is.
- Only the creator sees it. Included in data export, deleted with the account.

## Instagram
No official Instagram connection is set up in this project. This batch shows a clear "Instagram connection is not available yet" card, keeps the current manual check, and shows no synced numbers. A real connection needs a Meta developer app and review. That is a new service, so it needs your approval separately.

## Database
packages/db/supabase/0046.sql: the kit_code column and the invoices table, with row level security on.

## Owner decisions
1. Media kit is off until the creator turns it on. (Recommended.)
2. GST can be added only when the creator enters a GSTIN. (Recommended. Please also have an accountant check the invoice layout.)
3. No Meta app for now. (Recommended.)
