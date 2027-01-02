import { House, Plus, Users, UserRound, Search, Bookmark, ClipboardList, Send, MessagesSquare, BadgeCheck, IdCard, ReceiptText, LayoutDashboard, SlidersHorizontal, UsersRound, FileCheck2, ListChecks, CurrencyInr, Megaphone, ShieldCheck, DotsThree, Buildings, ChartLineUp, Flag } from "@fusio/ui";

/* Navigation for every role, one source. Rules: docs/03-ui-ux-design.md section 5.
   URLs are stable: API notifications, e2e tests and per-host routing point at them. */

export type Item = { href: string; label: string; icon: typeof House };
export type Group = { title: string; items: Item[] };
/** creator = top header (visitors, creators, PR mode). business and admin = sidebar. */
export type Side = "creator" | "business" | "admin";
export type Hat = "guest" | "creator" | "pr" | "business" | "admin";
export type BusinessKind = "brand" | "agency" | undefined;
const i = (href: string, label: string, icon: Item["icon"]): Item => ({ href, label, icon });

export const sideOf = (path: string): Side =>
  /^\/agency(\/|$)/.test(path) ? "business" : /^\/admin(\/|$)/.test(path) ? "admin" : "creator";
export const isPrModePath = (path: string) => /^\/pr-mode(\/|$)/.test(path);

/** "#more" opens the account sheet instead of navigating. */
export const MORE = "#more";

/** Phone tab bar. Centre item is the main job for that hat. */
export function tabs(hat: Hat): Item[] {
  switch (hat) {
    case "creator": return [i("/home", "Home", House), i("/circles", "Circles", Users), i("/discover", "Discover", Search), i("/my-campaigns", "Work", ClipboardList), i("/profile", "Me", UserRound)];
    case "pr": return [i("/home", "Home", House), i("/pr-mode", "PR", Megaphone), i("/discover", "Discover", Search), i("/my-campaigns", "Work", ClipboardList), i("/profile", "Me", UserRound)];
    case "business": return [i("/agency", "Home", House), i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/new", "New", Plus), i("/agency/applicants", "Applicants", ListChecks), i(MORE, "More", DotsThree)];
    case "admin": return [i("/admin", "Home", LayoutDashboard), i("/admin?tab=checks", "Approvals", ShieldCheck), i("/admin/lists", "Users", Users), i("/admin?tab=reports", "Reports", Flag), i(MORE, "More", DotsThree)];
    default: return [];
  }
}

/** Desktop header links (top-header hats only). */
export function headerLinks(hat: Hat): Item[] {
  switch (hat) {
    case "guest": return [i("/discover", "Campaigns", Search), i("/circles", "Circles", Users), i("/brand", "For brands", Buildings), i("/signup?as=agency", "For agencies", Megaphone)];
    case "creator": return [i("/home", "Home", House), i("/discover", "Discover", Search), i("/circles", "Circles", Users), i("/my-campaigns", "Work", ClipboardList)];
    case "pr": return [i("/home", "Home", House), i("/pr-mode", "PR", Megaphone), i("/discover", "Discover", Search), i("/my-campaigns", "Work", ClipboardList)];
    default: return [];
  }
}

/** Full menu: desktop sidebar for business and admin, account sheet for everyone. */
export function groupsFor(hat: Hat, kind?: BusinessKind): Group[] {
  switch (hat) {
    case "business": {
      const label = kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : "Business";
      const money = kind === "brand" ? [i("/agency/growth", "Growth", ChartLineUp)] : kind === "agency" ? [i("/agency/finance", "Finance", CurrencyInr)] : [i("/agency/finance", "Finance", CurrencyInr), i("/agency/growth", "Growth", ChartLineUp)];
      return [
        { title: "", items: [i("/agency", "Home", House)] },
        { title: "Campaigns", items: [i("/agency/campaigns", "Campaigns", ClipboardList), i("/agency/applicants", "Applicants", ListChecks), i("/agency/deliverables", "Deliverables", FileCheck2)] },
        { title: label, items: [...money, ...(kind === "brand" ? [] : [i("/agency/team", "Team and clients", UsersRound)]), i("/agency/community", "Circles", MessagesSquare)] },
        { title: "Account", items: [i("/agency/me", `${label} profile`, Buildings), i("/agency/settings", "Settings", SlidersHorizontal)] },
      ];
    }
    case "admin": return [
      { title: "", items: [i("/admin", "Overview", LayoutDashboard)] },
      { title: "Queues", items: [i("/admin?tab=checks", "Approvals", ShieldCheck), i("/admin?tab=pr", "PR requests", BadgeCheck), i("/admin?tab=reports", "Reports", Flag), i("/admin/pr-requests", "PR history", ListChecks)] },
      { title: "Records", items: [i("/admin/lists", "Users", Users), i("/admin/lists?kind=campaigns", "Campaigns", ClipboardList)] },
      { title: "Setup", items: [i("/admin/options", "Options", SlidersHorizontal)] },
    ];
    case "pr": return [
      { title: "PR", items: [i("/pr-mode", "PR home", Megaphone), i("/pr-mode/shortlists", "Shortlists", ListChecks), i("/pr-mode/campaigns", "Circle campaigns", ClipboardList), i("/pr-mode/creators", "Creators", Users), i("/pr-mode/commission", "Commission", CurrencyInr)] },
      ...creatorGroups,
    ];
    case "creator": return creatorGroups;
    default: return [];
  }
}

const creatorGroups: Group[] = [
  { title: "Work", items: [i("/my-campaigns", "Applications", ClipboardList), i("/deliverables", "Deliverables", Send), i("/saved", "Saved", Bookmark), i("/consents", "Sharing consent", ShieldCheck)] },
  { title: "Community", items: [i("/circles", "Circles", Users), i("/communities", "Campaign rooms", MessagesSquare)] },
  { title: "Profile", items: [i("/profile", "Profile", UserRound), i("/profile/passport", "Work passport", BadgeCheck), i("/profile/kit", "Media kit", IdCard), i("/profile/invoices", "Invoices", ReceiptText), i("/settings", "Settings", SlidersHorizontal)] },
];

/** Primary action per hat (desktop header button, centre of the phone bar for business). */
export function primaryAction(hat: Hat): [href: string, label: string] | undefined {
  return hat === "business" ? ["/agency/new", "New campaign"] : hat === "pr" ? ["/pr-mode/new-campaign", "Post in a circle"] : hat === "guest" ? ["/signup", "Join Fusio"] : undefined;
}

export function logoHref(hat: Hat) {
  return hat === "guest" ? "/" : hat === "business" ? "/agency" : hat === "admin" ? "/admin" : "/home";
}

/** The longest matching link is the open one. A campaign page belongs to Discover. */
export const activeHref = (path: string, items: readonly Item[]) => {
  if (items.some((x) => x.href === path)) return path;
  const plain = path.split("?")[0]!;
  const at = plain.startsWith("/campaigns/") ? "/discover" : plain;
  const hits = items.map((x) => x.href).filter((h) => { const base = h.split("?")[0]!; return h !== MORE && (at === base || (!["/agency", "/admin", "/pr-mode"].includes(h) && at.startsWith(`${base}/`))); });
  return hits.sort((a, b) => (a.includes("?") ? 1 : 0) - (b.includes("?") ? 1 : 0) || b.split("?")[0]!.length - a.split("?")[0]!.length)[0];
};
