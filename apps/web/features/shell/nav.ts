import { House, Plus, Users, UserRound, Search, Bookmark, ClipboardList, Send, MessagesSquare, BadgeCheck, IdCard, ReceiptText, LayoutDashboard, SlidersHorizontal, UsersRound, FileCheck2, ListChecks, CurrencyInr, Megaphone, ShieldCheck } from "@fusio/ui";

export type Item = { href: string; label: string; icon: typeof House };
export type Group = { title: string; items: Item[] };
/** Three shells only: creator top bar (PR mode and agency invites live here too),
 *  business sidebar, admin sidebar. There is no separate PR shell or PR login. */
export type Side = "creator" | "business" | "admin";
const i = (href: string, label: string, icon: Item["icon"]): Item => ({ href, label, icon });

export const sideOf = (path: string): Side =>
  /^\/agency(\/|$)/.test(path) ? "business" : /^\/admin(\/|$)/.test(path) ? "admin" : "creator";
export const isPrModePath = (path: string) => /^\/pr-mode(\/|$)/.test(path);

/** Option A Glass Grid header nav: exactly four items per signed-in role, in the
 *  locked centre-left column. The rail/avatar menu carries the rest. */
export const headerNav = {
  creator: [i("/discover", "Discover", Search), i("/circles", "Circles", Users), i("/my-campaigns", "My campaigns", ClipboardList), i("/saved", "Saved", Bookmark)],
  pr: [i("/circles", "Circles", Users), i("/pr-mode/shortlists", "Shortlists", ListChecks), i("/pr-mode/campaigns", "Campaigns", ClipboardList), i("/saved", "Saved", Bookmark)],
  admin: [i("/admin", "Overview", LayoutDashboard), i("/admin?tab=checks", "Approvals", ShieldCheck), i("/admin/lists", "Users", Users), i("/admin/lists?kind=campaigns", "Campaigns", ClipboardList)],
} as const;
export const businessHeaderNav = (kind: BusinessKind): Item[] => kind === "agency"
  ? [i("/agency", "Overview", LayoutDashboard), i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/team", "Clients", UsersRound), i("/agency/community", "Circles", MessagesSquare)]
  : [i("/agency", "Overview", LayoutDashboard), i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/applicants", "Applicants", ListChecks), i("/agency/community", "Circles", MessagesSquare)];

/** One set of header links for everyone who is not signed in. Fees lives in the footer. */
export const visitorLinks: [href: string, label: string][] = [["/discover", "Discover"], ["/circles", "Circles"], ["/brand", "For brands"], ["/#agencies", "For agencies"]];

export type BusinessKind = "brand" | "agency" | undefined;
const who = (kind: BusinessKind) => (kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : "Business");

/** Rail + avatar-menu sections. Brand never sees Finance or Team; agency never sees Growth.
 *  Notifications is the bell, New campaign is the header CTA — neither is a rail row. */
export function businessGroups(kind: BusinessKind): Group[] {
  const money = kind === "brand" ? [i("/agency/growth", "Growth", Megaphone)]
    : kind === "agency" ? [i("/agency/finance", "Finance", CurrencyInr)]
    : [i("/agency/finance", "Finance", CurrencyInr), i("/agency/growth", "Growth", Megaphone)];
  const team = kind === "brand" ? [] : [i("/agency/team", "Team", UsersRound)];
  return [
    { title: "Start", items: [i("/agency", "Dashboard", LayoutDashboard)] },
    { title: "Campaigns", items: [i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/applicants", "Applicants", ListChecks), i("/agency/deliverables", "Deliverables", FileCheck2)] },
    { title: who(kind), items: [...money, ...team, i("/agency/community", "Circles", MessagesSquare), i("/agency/me", `${who(kind)} profile`, UserRound), i("/agency/settings", "Settings", SlidersHorizontal)] },
  ];
}

export const groups: Record<"creator" | "admin", Group[]> = {
  creator: [
    { title: "Start", items: [i("/home", "Home", House)] },
    { title: "Campaigns", items: [i("/discover", "Discover", Search), i("/my-campaigns", "My campaigns", ClipboardList), i("/saved", "Saved", Bookmark), i("/deliverables", "Deliverables", Send), i("/consents", "PR consent requests", ShieldCheck)] },
    { title: "Community", items: [i("/circles", "Circles", Users), i("/communities", "Campaign rooms", MessagesSquare)] },
    { title: "Me", items: [i("/profile", "Profile", UserRound), i("/profile/passport", "Work Passport", BadgeCheck), i("/profile/kit", "Media kit", IdCard), i("/profile/invoices", "Invoices", ReceiptText), i("/settings", "Settings", SlidersHorizontal)] },
  ],
  admin: [{ title: "Admin", items: [i("/admin", "Overview", LayoutDashboard), i("/admin?tab=checks", "Approvals", ShieldCheck), i("/admin/lists", "Users", Users), i("/admin/lists?kind=campaigns", "Campaigns", ClipboardList), i("/admin?tab=reports", "Reports", ShieldCheck), i("/admin/options", "Options", SlidersHorizontal)] }],
};

/** Avatar-menu sections while wearing the PR hat. */
export const prGroups: Group[] = [
  { title: "PR", items: [i("/pr-mode", "Home", House), ...headerNav.pr, i("/pr-mode/creators", "Creators", Users), i("/pr-mode/commission", "Commission", CurrencyInr)] },
  { title: "Me", items: [i("/profile", "Profile", UserRound), i("/consents", "PR consent requests", ShieldCheck), i("/settings", "Settings", SlidersHorizontal)] },
];

// Phone bar, same shape for every role: two tabs, Home in the centre, one tab, account last.
export const pill = {
  creator: [i("/discover", "Discover", Search), i("/circles", "Circles", Users), i("/home", "Home", House), i("/my-campaigns", "My work", ClipboardList), i("/profile", "Account", UserRound)],
  guest: [i("/discover", "Discover", Search), i("/brand", "Brands", Users), i("/", "Home", House), i("/signup", "Join", Plus), i("/login", "Sign in", UserRound)],
  pr: [i("/pr-mode/shortlists", "Shortlists", ListChecks), i("/pr-mode/creators", "Creators", Users), i("/pr-mode", "Home", House), i("/pr-mode/new-campaign", "Post", Plus), i("/profile", "Account", UserRound)],
  business: [i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/applicants", "Applicants", ListChecks), i("/agency", "Home", House), i("/agency/new", "New", Plus), i("/agency/me", "Account", UserRound)],
  admin: [i("/admin?tab=checks", "Approvals", ShieldCheck), i("/admin?tab=reports", "Reports", ClipboardList), i("/admin", "Home", House), i("/admin/lists", "Users", Users), i("/admin/options", "Options", SlidersHorizontal)],
} as const;

/** Centre + sheet. Exactly the create/next actions for the hat being worn. */
export const actions: Record<"creator" | "guest" | "pr" | "admin", [href: string, label: string, hint: string][]> = {
  creator: [["/discover", "Find a campaign", "See what is open now"], ["/my-campaigns", "Check my applications", "Status and next step"], ["/deliverables", "Send my content", "For campaigns you were picked for"], ["/circles", "Join a circle", "City and interest groups"]],
  guest: [["/discover", "Find a campaign", "Look around without signing in"], ["/signup?as=creator", "Join as a creator", "Apply to campaigns"], ["/brand", "Post a campaign", "For brands and local businesses"]],
  pr: [["/pr-mode/new-shortlist", "New shortlist", "Creators for a brand or agency"], ["/pr-mode/new-campaign", "Post a Circle campaign", "Circle only — not on Discover"], ["/pr-mode/creators", "Add a creator", "To one of your shortlists"], ["/pr-mode/commission", "Check commission", "Expected and earned"]],
  admin: [["/admin?tab=checks", "Review approvals", "Verification and publish queues"], ["/admin?tab=pr", "Review PR requests", "Approve creators as PR"], ["/admin?tab=reports", "Moderate reports", "Reported content"], ["/admin/lists", "Search users", "Accounts, agencies, campaigns"]],
};
export const businessActions = (kind: BusinessKind): [string, string, string][] => kind === "brand"
  ? [["/agency/new", "New campaign", "Post it yourself, or assign an agency"], ["/agency/applicants", "Review applicants", "Shortlist and select"], ["/agency/growth", "See your growth", "Investment, posts and cost per post"]]
  : [["/agency/new", "New campaign", "Post what you need"], ["/agency/applicants", "Review applicants", "Shortlist and select"], ["/agency/deliverables", "Check content", "Review and mark paid"]];

/** The longest matching link is the open one. A campaign page belongs to Discover. */
export const activeHref = (path: string, items: readonly Item[]) => {
  if (items.some((x) => x.href === path)) return path;
  const plain = path.split("?")[0]!;
  const at = plain.startsWith("/campaigns/") ? "/discover" : plain;
  // PR home is the parent of every PR screen, so it only lights up on itself.
  const hits = items.map((x) => x.href).filter((h) => { const base = h.split("?")[0]!; return at === base || (h !== "/pr-mode" && at.startsWith(`${base}/`)); });
  // Query-tab links (/admin?tab=reports) must not steal the plain page's
  // active state: exact path prefers the link without a query.
  return hits.sort((a, b) => (a.includes("?") ? 1 : 0) - (b.includes("?") ? 1 : 0) || b.split("?")[0]!.length - a.split("?")[0]!.length)[0];
};
