# Fusio live test plan (2 January 2027)

For the person or AI tester checking the live site. Record PASS, FAIL or BLOCKED against every ID. Expected results come from reading the code; none of these steps has been run yet.

- Web: https://fusio-web.vercel.app
- API: https://fusio-two.vercel.app (no direct testing needed)

## Rules for the tester

1. Sign-in is Google only. The owner types every Google password. Do not ask for, store or write down passwords, codes, keys or links containing tokens.
2. This is the live site. Touch only the four accounts below and campaigns that show the Dummy badge.
3. Do not delete an account, change launch limits, or add or remove options.
4. In admin, never approve, reject, suspend or remove anything that belongs to someone else.
5. Use one browser profile per account, so roles do not mix.
6. Payments are records only. No real money moves.
7. If a step fails, take a screenshot, note it, and carry on. If "too many requests" shows, wait a minute.

## Logins

| Code | Account | Role | Business or profile | Starts at |
| --- | --- | --- | --- | --- |
| AD | joinfusio@gmail.com | Platform admin | none | /admin/login, then /admin |
| CR | heslibk@gmail.com | Creator | Coimbatore, Food, 12,400 followers | /login, then /home |
| BR | kabsonkabilesh@gmail.com | Brand | Kovai Filter House | /login, then /agency |
| AG | kabeleshwas@gmail.com | Agency | Western Ghats Social | /login, then /agency |

Names are the seed defaults. An account set up earlier keeps its own name.

Seeded campaigns: Filter coffee mornings (has one waiting application from CR), Weekend tiffin review, Cafe visit for two (barter, Erode) - brand. Festive collection try-on, Salon makeover story, 30 day fitness start - agency.

## Retest after fixes-6

UI-01 (both switches, header and account menu), UI-04 (barter shows the rupee sign), BR-02 and AD-03 (after uploads). Passed on fixes-5 at 1058px: UI-02, UI-03, UI-06, Settings for three roles, UI-05 desktop, A11Y-01 in part.

## Already confirmed

fusio-live-fixes-3 (Muse, 2 January 2027): PASS for the campaign form "Not saved" message, no header overlap at 1058px, and "Creator added." on a shortlist add.

AD-03 and BR-02 wait for the logo and proof uploads.

## Step 0: setup check (owner, before testing)

1. In the Supabase SQL Editor run `sample-fill.sql` again (fixes campaign dates; safe to re-run).
2. Upload in the app: CR photo; BR and AG logo and proof; a cover on each of the six campaigns.
3. Run `check-accounts.sql` (read only) and send the whole result to Claude.

Start testing when every row says OK. "Instagram verified" stays MISSING until AD-02.

## Devices

Run each role on a computer (about 1440 wide) and a phone (360 to 412 wide). Write results as desktop / phone, for example PASS / FAIL.

## 1. Visitor (signed out, private window)

| ID | Steps | Expected | Result |
| --- | --- | --- | --- |
| VI-01 | Open the home page | Hero says "near you"; three role choices; no bottom bar on phone | |
| VI-02 | Pick each role in turn | Row shows a tick, text stays readable on hover, Google button is full width and not cut off | |
| VI-03 | Phone: press the lower business button | Scrolls to the "Join or log in" panel | |
| VI-04 | Open Campaigns (/discover) and one campaign | Opens without login; Dummy badge shows; Apply asks you to log in | |
| VI-05 | Open /circles, /brand, /terms, /privacy | Each loads, no broken layout | |
| VI-06 | Open /agency, /admin, /home directly | /agency and /admin ask to sign in; /home shows public campaigns with Join Fusio and no personal data | |
| VI-07 | Open /login and /signup | Google button only, centred | |

## 2. Creator, part 1 (heslibk@gmail.com)

| ID | Steps | Expected | Result |
| --- | --- | --- | --- |
| CR-01 | Log in with Google | Lands on /home; phone bar: Home, Circles, Discover, Work, Me; only the open tab has a label | |
| CR-02 | Me: check profile, photo, rates; edit bio; save; reload | New bio stays; photo shows | |
| CR-03 | Edit profile with phone "123" | Error asks for 10 to 15 digits; nothing saved. Restore the old phone | |
| CR-04 | Settings or profile: Ask for a check (Instagram) | Request is recorded; not yet verified. Needed for AD-02 | |
| CR-05 | Discover: search, filter, bookmark a campaign, open Saved | Results change; bookmark appears in Saved and survives reload | |
| CR-06 | Apply to "Weekend tiffin review": quote 3000, accept terms if asked, send | Confirmation; shows under Work as waiting | |
| CR-07 | Open the same campaign again | Says applied; cannot apply twice | |
| CR-08 | Apply to "Cafe visit for two" (barter) | Can apply without a cash quote. Then Withdraw it from Work and confirm | |
| CR-09 | Circles: open Coimbatore, read the seeded question, post and comment "test" | Both appear after reload | |
| CR-10 | Open Work Passport, media kit, creator card preview; create a media kit link and open it in a private window | Public kit loads; no phone number shown | |
| CR-11 | Open /agency and /admin | No business or admin data shows | |

## 3. Brand, before Instagram approval (kabsonkabilesh@gmail.com)

| ID | Steps | Expected | Result |
| --- | --- | --- | --- |
| BR-01 | Log in | Lands on /agency; menu has Growth, no Finance, no Team | |
| BR-02 | Brand profile: check name, logo, proof, approval | Shows approved; logo loads | |
| BR-03 | Applicants: Filter coffee mornings | CR's application (quote 4,500) is there; phone number hidden | |
| BR-04 | View profile, then Shortlist | Status becomes Shortlisted; CR gets a notification | |
| BR-05 | Only if CR is not yet verified: try to Select | Refused because Instagram is not verified | |

## 4. Admin (joinfusio@gmail.com)

| ID | Steps | Expected | Result |
| --- | --- | --- | --- |
| AD-01 | Log in at /admin/login | Admin home with numbers; desktop sidebar; phone bar Home, Approvals, Users, Reports, More | |
| AD-02 | Approvals: heslibk's Instagram request, Verify username only | Request leaves the queue; CR shows as verified | |
| AD-03 | Users, Agencies tab: View proof for Kovai Filter House (after BR uploads it) | The uploaded file opens | |
| AD-04 | Agencies: search "Kovai". Campaigns: type "coffee", press Search campaigns. Users: search a person's name | Correct rows show | |
| AD-05 | Options and Places: look only | Cities and categories listed; creator and agency limits shown | |
| AD-06 | Logs | Recent actions listed, including AD-02; note any server errors | |

## 5. Full campaign flow (BR and CR)

| ID | Who | Steps | Expected | Result |
| --- | --- | --- | --- | --- |
| FL-01 | BR | Select CR on Filter coffee mornings | Selected; brand can now see the phone number | |
| FL-02 | CR | Notifications, then Deliverables | Selection notice; campaign needs action | |
| FL-03 | CR | Send content link https://example.com/draft | Shows as submitted | |
| FL-04 | BR | Deliverables: type a note, Request changes | CR sees the note | |
| FL-05 | CR | Send updated link | New link shows to BR | |
| FL-06 | BR | Approve draft | Approved | |
| FL-07 | CR | Save live post link https://example.com/live | BR sees it | |
| FL-08 | BR | Mark as verified, then Mark as paid | Each asks or updates clearly; CR sees paid | |
| FL-09 | BR, CR | CR rates the business; BR rates CR from Applicants, after Paid | Rating saved once | |
| FL-10 | CR | Passport and invoices: create an invoice, open Print or save as PDF | Completed work counted; invoice prints without date or web address | |
| FL-11 | BR | Growth | Figures include this campaign | |

## 6. Brand campaigns and agency (BR, AG)

| ID | Who | Steps | Expected | Result |
| --- | --- | --- | --- | --- |
| BR-06 | BR | New: save a draft "TEST - please ignore" with a 10-letter description, then Publish | Draft saves; publish refused as incomplete | |
| BR-07 | BR | Set submit-by before the visit date | Clear date error | |
| BR-08 | BR | Fix dates and description, Publish, Pause, Resume | Status follows each action; visible in Discover only while published | |
| BR-09 | BR | Assign it to Western Ghats Social | Waiting for the agency | |
| AG-01 | AG | Log in | /agency shows Western Ghats Social; menu has Finance and Team, no Growth | |
| AG-02 | AG | Campaigns: Accept assignment | Moves into AG's campaigns | |
| AG-03 | AG | Finance: create an invoice to the brand, Mark as paid | Saved and marked paid | |
| AG-04 | AG | Team: create a viewer invite link (do not send or record it) | Link is created; note only that it worked | |
| AG-05 | AG | Open one of the three agency campaigns and its applicants | Loads; no other business's applicants | |
| AG-06 | AG | Close the TEST campaign | Closed; gone from Discover | |

## 7. Creator, part 2: PR role (CR, AD)

| ID | Who | Steps | Expected | Result |
| --- | --- | --- | --- | --- |
| PR-01 | CR | /pr-mode/request: fill in "test" answers, Send request | Shows as waiting | |
| PR-02 | AD | Approvals, PR requests: approve heslibk | Approved | |
| PR-03 | CR | Open PR mode | Bar shows PR in place of Circles; shortlists and circle campaigns open | |
| PR-04 | CR | Open the "TEST" shortlist (or create it); add the Instagram username saved on CR's profile (it must be verified) with quote 100; then try an invented handle | Real handle saves with payment details hidden; invented handle says no verified creator | |
| PR-05 | CR | Back to Creator mode, log out | Returns to creator screens, then signed out | |

## 8. Accessibility (repeat on Home, Discover, campaign, Apply sheet, Applicants, Admin)

| ID | Steps | Expected | Result |
| --- | --- | --- | --- |
| A11Y-01 | Desktop: use only Tab, Shift+Tab, Enter, Space, Esc | Everything reachable, focus visible, sheets close with Esc and focus returns | |
| A11Y-02 | Zoom 200%, and width 320 | No sideways page scroll, nothing cut off or hidden | |
| A11Y-03 | Phone: large text setting | Labels and buttons still readable, bar does not overlap content | |
| A11Y-04 | Screen reader (TalkBack or NVDA) | Icon-only tabs, bell and bookmarks are announced by name; form errors are read | |
| A11Y-05 | Phone: tap small controls | Targets are easy to hit; nothing sits under system bars | |

An AI tester that cannot use a real phone or screen reader should mark those BLOCKED, not PASS.

## 9. fusio-live-fixes-4 (not yet run)

| ID | Who | Steps | Expected | Result |
| --- | --- | --- | --- | --- |
| UI-01 | CR with PR role | At 1058 and 1280 wide, in Creator and PR mode | No cut-off search text or overlap; the search button opens a search sheet | |
| UI-02 | BR | New: fill all but Apply by, Save draft | Message says to pick a date for "Apply by"; that button has a red border | |
| UI-03 | BR | New: leave Campaign title empty, Save draft | Message names "Campaign title" | |
| UI-04 | All | Compare dates and money on Discover, campaign page, Work, Saved, Finance, Admin lists | Dates like "9 Jan 2027"; money like "₹3,000 to ₹5,000"; paise, if any, two digits | |
| UI-05 | BR, AG | Open a published campaign that is not their own, desktop and phone | No Apply button; business account note and "Open business home" | |
| UI-06 | CR | Open the same campaign | Apply works as before | |

## Report format

For each FAIL or BLOCKED:

    ID:
    Account code:
    Device, browser and width:
    What I did:
    What I expected:
    What happened (exact message):
    Screenshot:

End with totals: PASS, FAIL, BLOCKED. Hide phone numbers, invite links and kit links in screenshots.
