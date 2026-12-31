import { House, Users, UserRound, Search, Bookmark, ClipboardList, Send, BellIcon, MessagesSquare, BadgeCheck, IdCard, ReceiptText, LayoutDashboard, SlidersHorizontal, FilePlus2, UsersRound, FileCheck2, ListChecks, CurrencyInr, Megaphone } from "@fusio/ui";

export type Item = { href: string; label: string; icon: typeof House };
export type Group = { title: string; items: Item[] };
export type Side = "creator" | "business" | "pr" | "admin";
const i = (href: string, label: string, icon: Item["icon"]): Item => ({ href, label, icon });

export const sideOf = (path: string): Side => /^\/agency(\/|$)/.test(path) ? "business" : /^\/pr(\/|$)/.test(path) ? "pr" : /^\/admin(\/|$)/.test(path) ? "admin" : "creator";

export const groups: Record<Side, Group[]> = {
  creator: [
    { title: "Start", items: [i("/home", "Home", House)] },
    { title: "Campaigns", items: [i("/discover", "Discover", Search), i("/my-campaigns", "My campaigns", ClipboardList), i("/saved", "Saved", Bookmark), i("/deliverables", "Deliverables", Send)] },
    { title: "Community", items: [i("/circles", "Circles", Users), i("/communities", "Campaign rooms", MessagesSquare)] },
    { title: "Me", items: [i("/profile", "Profile", UserRound), i("/profile/passport", "Work Passport", BadgeCheck), i("/profile/kit", "Media kit", IdCard), i("/profile/invoices", "Invoices", ReceiptText), i("/notifications", "Notifications", BellIcon), i("/settings", "Settings", SlidersHorizontal)] },
  ],
  business: [
    { title: "Start", items: [i("/agency", "Dashboard", LayoutDashboard)] },
    { title: "Campaigns", items: [i("/agency/campaigns", "All campaigns", ClipboardList), i("/agency/new", "New campaign", FilePlus2), i("/agency/applicants", "Applicants", ListChecks), i("/agency/deliverables", "Deliverables", FileCheck2)] },
    { title: "Business", items: [i("/agency/finance", "Finance", CurrencyInr), i("/agency/growth", "Growth", Megaphone), i("/agency/me", "Business profile", UserRound), i("/agency/team", "Team", UsersRound), i("/agency/community", "Circles", MessagesSquare), i("/agency/notifications", "Notifications", BellIcon), i("/agency/settings", "Settings", SlidersHorizontal)] },
  ],
  pr: [{ title: "PR", items: [i("/pr", "Shortlists", ClipboardList)] }],
  admin: [{ title: "Admin", items: [i("/admin", "Overview", LayoutDashboard), i("/admin/lists", "Users", Users), i("/admin/options", "Options", SlidersHorizontal)] }],
};

// Two items sit either side of the centre button.
export const pill: Record<Side, Item[]> = {
  creator: [i("/home", "Home", House), i("/discover", "Discover", Search), i("/circles", "Circles", Users), i("/profile", "Me", UserRound)],
  business: [i("/agency", "Home", House), i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/community", "Circles", Users), i("/agency/me", "Me", UserRound)],
  pr: [],
  admin: groups.admin[0]!.items,
};

export const actions: Record<"creator" | "guest" | "business", [href: string, label: string, hint: string][]> = {
  creator: [["/discover", "Find a campaign", "See what is open now"], ["/my-campaigns", "Check my applications", "Status and next step"], ["/deliverables", "Send my content", "For campaigns you were picked for"], ["/circles", "Join a circle", "City and interest groups"]],
  guest: [["/discover", "Find a campaign", "Look around without signing in"], ["/signup?as=creator", "Join as a creator", "Apply to campaigns"], ["/brand", "Post a campaign", "For brands and local businesses"]],
  business: [["/agency/new", "New campaign", "Post what you need"], ["/agency/applicants", "Review applicants", "Shortlist and select"], ["/agency/deliverables", "Check content", "Review and mark paid"]],
};

/** One set of header links for everyone who is not signed in. */
export const visitorLinks: [href: string, label: string][] = [["/discover", "Discover"], ["/#creators", "For creators"], ["/brand", "For brands"], ["/#agencies", "For agencies"], ["/#how", "How it works"], ["/#pricing", "Fees"]];

/** The longest matching link is the open one. A campaign page belongs to Discover. */
export const activeHref = (path: string, items: Item[]) => {
  const at = path.startsWith("/campaigns/") ? "/discover" : path;
  return items.map((x) => x.href).filter((h) => at === h || at.startsWith(`${h}/`)).sort((a, b) => b.length - a.length)[0];
};

export type BusinessKind = "brand" | "agency" | undefined;
/** Brand and agency share routes, not wording: each sees its own money page and profile name. */
export function businessGroups(kind: BusinessKind): Group[] {
  const money = kind === "brand" ? [i("/agency/growth", "Growth", Megaphone)]
    : kind === "agency" ? [i("/agency/finance", "Finance", CurrencyInr)]
    : [i("/agency/finance", "Finance", CurrencyInr), i("/agency/growth", "Growth", Megaphone)];
  const who = kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : "Business";
  return [
    { title: "Start", items: [i("/agency", "Dashboard", LayoutDashboard)] },
    { title: "Campaigns", items: [i("/agency/campaigns", "All campaigns", ClipboardList), i("/agency/new", "New campaign", FilePlus2), i("/agency/applicants", "Applicants", ListChecks), i("/agency/deliverables", "Deliverables", FileCheck2)] },
    { title: who, items: [...money, i("/agency/me", `${who} profile`, UserRound), i("/agency/team", "Team", UsersRound), i("/agency/community", "Circles", MessagesSquare), i("/agency/notifications", "Notifications", BellIcon), i("/agency/settings", "Settings", SlidersHorizontal)] },
  ];
}
export const businessActions = (kind: BusinessKind): [string, string, string][] => kind === "brand"
  ? [["/agency/new", "New campaign", "Post it yourself, or assign an agency"], ["/agency/applicants", "Review applicants", "Shortlist and select"], ["/agency/growth", "See your growth", "Investment, posts and cost per post"]]
  : [["/agency/new", "New campaign", "Post what you need"], ["/agency/applicants", "Review applicants", "Shortlist and select"], ["/agency/deliverables", "Check content", "Review and mark paid"]];
