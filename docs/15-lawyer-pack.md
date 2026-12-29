# Lawyer pack (30 December 2026)

Facts about how Fusio handles data, taken from the code. Send this with the text of /privacy and /terms. It is not legal advice.

## The service
An online marketplace in India, launching in Coimbatore. Agencies publish campaigns and creators apply. Each campaign has a community for posts and replies. Fusio does not hold or move money. It is free now, with a limit of 50 creators and 50 agencies. The website is live and anyone with a Google account can join up to that limit.

## Data collected
| Data | Details |
|---|---|
| Account | Name, email address and profile picture link from Google |
| Contact | Creator's phone number |
| Creator profile | Area, niche, languages, Instagram username, follower count, average views, engagement rate, about text, portfolio links, rates, photo |
| Agency | Name, about text, website, logo, team members and roles |
| Work | Campaigns, applications, quotes, messages, content links, live post links, payment records (amount and date only), reviews |
| Community | Posts, replies, votes, reports, blocks, saved campaigns |
| Technical | Request logs, IP address for rate limits (stored in the database only as a hash), server error records without personal data |
| In the browser | Sign-in session and theme choice |

## Who sees what
- Signed-out visitors: published campaigns, with agency name, logo and cover.
- Agencies a creator applies to: name, profile, quote and message. Phone number only once selected (not to Viewer team members).
- Any verified agency with the link: creator profile without the phone number.
- Community members: posts and replies there.
- Fusio administrators: reports, and lists of users, agencies and campaigns without phone numbers or email addresses. The owner also has direct access to the database.

## Companies that process data
| Company | For | Location |
|---|---|---|
| Vercel | Hosting | Mumbai region |
| Supabase | Database and sign-in | Mumbai |
| Cloudflare | Photos, logos, covers | Not fixed to India as far as recorded |
| Google | Sign-in | Outside our control |
| GitHub | Code and error alerts | Holds no user data by design |

## Deletion and copies
- A user deletes their account on the profile page. An agency owner must close the agency first.
- Removed: sign-in, phone number, photo, profile details, post and reply text, review comments, content links, saved campaigns, notifications, votes, blocks.
- Kept under "Deleted user": applications with quotes, status history, payment records, ratings, reports, admin activity records.
- Users can download their data as a file. It does not include notifications, reports they made, votes or blocks, and the email address is held only by the sign-in service.
- There is no fixed period after which data, logs or backups are removed.

## Where the drafts and the app differ
- The privacy notice still lists a password, and the terms ask users to keep it private. Sign-in is now Google only.
- The privacy notice does not mention agency details, the Instagram check, or that administrators see lists of users.
- The notice says contact details are removed on deletion but does not list everything that is kept.

## Questions for the lawyer
1. What do the Digital Personal Data Protection Act and its rules require of us now, and by which dates?
2. Must we name a legal entity, a postal address and a grievance officer? Both pages only say "Fusio" and give an email address.
3. Is the "18 or over" statement next to the Google button enough, or must age and consent be recorded?
4. What duties do the IT intermediary rules put on us for posts, reviews and uploaded images, including response times?
5. What must we say or require about paid promotion labels (ASCI and consumer protection rules)?
6. Are our terms on payment disputes between agency and creator, and our liability, adequate?
7. How long may or must we keep records and logs, and what must we do after a data breach?
8. Do barter deals or later paid featured listings raise tax or GST duties?
