# Batch 2 proposal - Circles

Status: waiting for owner approval. No code or SQL written.

## Idea
A circle is a hashtag community that anyone can join before applying to any campaign. Posts reuse the existing community tables, so replies, votes, reports, blocks, account deletion and data export keep one code path. Campaign rooms stay as they are.

## Schema (one SQL file, packages/db/supabase/0045.sql)
| Change | Columns |
| --- | --- |
| New table circles | id, slug (unique), name, city (optional), description, removed_at, created_at |
| New table circle_members | circle_id, user_id, joined_at. One row per pair |
| New table campaign_circles | campaign_id, circle_id. One row per pair |
| community_posts | campaign_id becomes optional, add circle_id. Exactly one of the two is set. A circle post cannot be of type selected |

Row level security is on for the new tables. Existing rows do not change.

"Campaign posts with Apply" are not stored as posts. The circle room lists the published campaigns in campaign_circles as cards, so pay, spots and closing always match the campaign.

## Rules
| Action | Who |
| --- | --- |
| See circles, member count, targeted campaigns | Anyone, signed out too |
| Read posts, join, leave | Signed in (posts need joining) |
| Discussion or question post, reply, vote | Members |
| Announcement, create circle, remove post | Fusio admin |
| Target circles on a campaign (up to 3) | Whoever can edit that campaign draft |
| Report and block | Same as campaign rooms |

Suspended accounts stay read only. Member counts are real, starting at zero.

## Starting circles
#coimbatorelocalshops, #travelopportunities, #foodreviewchennai, #coimbatore, #chennai.

## Code that assumes every post has a campaign
These need a change and a test: permission check and block list in packages/db/src/community.ts, the notification list and admin report queue in packages/db/src/campaigns.ts, and account export.

## Not in this batch
User-created circles, circle moderators, images in posts, new notification types for circle posts.

## Owner decisions
1. Only Fusio admins create circles. (Recommended: avoids spam at launch.)
2. Signed-out visitors cannot read posts. (Recommended: member names stay private.)
3. The five starting circles above.
