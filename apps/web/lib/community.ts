// Community access rules (UI demo). The API must enforce these again once it exists.
export type Tab = "Discussion" | "Announcements" | "Q&A" | "Selected";
export type Role = "visitor" | "member" | "selected";

const SELECTED = ["Selected", "Content Submitted", "Approved", "Paid"];
export const roleFor = (status: string | undefined, joined: boolean): Role =>
  status && SELECTED.includes(status) ? "selected" : joined ? "member" : "visitor";
export const tabsFor = (role: Role): Tab[] =>
  role === "visitor" ? [] : role === "member" ? ["Discussion", "Announcements", "Q&A"] : ["Discussion", "Announcements", "Q&A", "Selected"];
export const canPost = (role: Role, tab: Tab) => tab !== "Announcements" && tabsFor(role).includes(tab);

export function visiblePosts<T extends { tab: Tab; author: string; agency?: boolean; pinned?: boolean; removed?: boolean }>(posts: T[], tab: Tab, role: Role, blocked: string[]): T[] {
  if (!tabsFor(role).includes(tab)) return [];
  return posts.filter((p) => p.tab === tab && !p.removed && (p.agency || !blocked.includes(p.author))).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
}

// Agency moderation. Removal is soft, so history is kept.
type Moderated = { id: string; tab: Tab; pinned?: boolean; removed?: boolean; replies: { author: string; body: string; agency?: boolean }[] };
export const removePost = <T extends Moderated>(posts: T[], id: string): T[] => posts.map((p) => (p.id === id ? { ...p, removed: true } : p));
export const togglePin = <T extends Moderated>(posts: T[], id: string): T[] => posts.map((p) => (p.id === id && p.tab === "Announcements" ? { ...p, pinned: !p.pinned } : p));
export function answer<T extends Moderated>(posts: T[], id: string, author: string, text: string): T[] {
  const body = text.trim();
  return body ? posts.map((p) => (p.id === id && p.tab === "Q&A" && !p.removed ? { ...p, replies: [...p.replies, { author, body, agency: true }] } : p)) : posts;
}
