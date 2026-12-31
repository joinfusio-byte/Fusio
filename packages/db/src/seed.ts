// Invented Coimbatore sample data. Phone numbers are placeholders, not real.
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as s from "./schema.ts";

export const ids = Object.fromEntries(["owner", "viewer", "outsider", "priya", "arun", "agency", "other", "campaign", "draft", "application", "arunApplication"].map((k, i) => [k, `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`])) as Record<string, string>;

export async function seed(db: Pick<PgDatabase<PgQueryResultHKT>, "insert">) {
  const u = (k: string, name: string) => ({ id: ids[k]!, name });
  await db.insert(s.listOptions).values([...["Coimbatore", "Tirupur", "Salem", "Erode", "Chennai"].map((name) => ({ kind: "city" as const, name })), ...["Food", "Beauty", "Fashion", "Lifestyle", "Travel", "Fitness", "Education", "Technology"].map((name) => ({ kind: "category" as const, name }))]).onConflictDoNothing();
  await db.insert(s.users).values([u("owner", "Sample Owner"), u("viewer", "Sample Viewer"), u("outsider", "Other Agency Owner"), u("priya", "Priya (sample)"), u("arun", "Arun (sample)")]);
  await db.insert(s.userContacts).values([{ userId: ids.priya, phone: "0000000001" }, { userId: ids.arun, phone: "0000000002" }]);
  await db.insert(s.creatorProfiles).values([{ userId: ids.priya, area: "RS Puram", niche: "Food", followers: 12400, instagram: "priya.sample", igVerified: "priya.sample" }, { userId: ids.arun, area: "Peelamedu", niche: "Lifestyle", followers: 22100, instagram: "arun.sample", igVerified: "arun.sample" }]);
  await db.insert(s.agencies).values([{ id: ids.agency, name: "ABC Influencer Agency", verifiedAt: new Date(), approvalStatus: "approved" }, { id: ids.other, name: "Kovai Social", verifiedAt: new Date(), approvalStatus: "approved" }]);
  await db.insert(s.agencyMembers).values([{ agencyId: ids.agency, userId: ids.owner, role: "owner" }, { agencyId: ids.agency, userId: ids.viewer, role: "viewer" }, { agencyId: ids.other, userId: ids.outsider, role: "owner" }]);
  const c = { agencyId: ids.agency, area: "RS Puram", minPaise: 300000, maxPaise: 500000, spots: 2, deadline: "2027-01-10", category: "Food", deliverables: "1 Reel + 2 Stories", minFollowers: 5000, maxFollowers: 30000 };
  await db.insert(s.campaigns).values([{ ...c, id: ids.campaign, title: "New Restaurant Launch", status: "published" }, { ...c, id: ids.draft, title: "Unpublished draft" }]);
  await db.insert(s.applications).values([{ id: ids.application, campaignId: ids.campaign, creatorId: ids.priya, quotePaise: 400000, status: "Selected" }, { id: ids.arunApplication, campaignId: ids.campaign, creatorId: ids.arun, quotePaise: 500000 }]);
}
