"use client";
// Calls the API with the Supabase sign-in when configured, and otherwise with the stand-in login.
import { useCallback, useEffect, useState } from "react";
import { slugs, type Campaign } from "./campaign";
import { authFor, supabase } from "./auth";

export const users = { creator: ["priya", "arun", "meena"], agency: ["owner", "viewer"], admin: ["admin"] } as const;
export function devUser(side: keyof typeof users): string {
  const saved = localStorage.getItem(`dev-${side}`);
  return (users[side] as readonly string[]).includes(saved ?? "") ? saved! : users[side][0];
}

async function identity(side: keyof typeof users): Promise<Record<string, string>> {
  if (!supabase) return { "x-dev-user": devUser(side) };
  const { data } = await authFor(side === "admin")!.auth.getSession();
  return data.session ? { authorization: `Bearer ${data.session.access_token}` } : {};
}

// A create that got no clear answer keeps its key, so pressing the button again cannot make a second copy.
const retryKeys = new Map<string, string>();
const sending = new Map<string, Promise<unknown>>();

export function api<T>(side: keyof typeof users, path: string, method = "GET", body?: unknown): Promise<T> {
  if (method !== "POST") return request<T>(side, path, method, body);
  const print = JSON.stringify([side, path, body ?? null]);
  // A double press while the first is still going shares its answer.
  let going = sending.get(print) as Promise<T> | undefined;
  if (!going) {
    going = request<T>(side, path, method, body, print).finally(() => sending.delete(print));
    sending.set(print, going);
  }
  return going;
}

async function request<T>(side: keyof typeof users, path: string, method: string, body?: unknown, print?: string): Promise<T> {
  const key = print ? retryKeys.get(print) ?? crypto.randomUUID() : undefined;
  if (print && key) retryKeys.set(print, key);
  const res = await fetch(`/api${path}`, { method, headers: { ...(await identity(side)), ...(body ? { "content-type": "application/json" } : {}), ...(key ? { "idempotency-key": key } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => null);
  // A server error or a save still running leaves the outcome unknown, so the key stays.
  if (print && res.status < 500 && data?.error?.code !== "REQUEST_IN_PROGRESS") retryKeys.delete(print);
  if (!res.ok) throw Object.assign(new Error(data?.error?.message ?? "Cannot reach the API. Start it and try again."), { code: data?.error?.code as string | undefined, fields: data?.error?.details?.fields as Record<string, string> | undefined });
  return data as T;
}

/** For file downloads (CSV) that are not JSON. Same sign-in as api(). */
export async function apiText(side: keyof typeof users, path: string): Promise<string> {
  const res = await fetch(`/api${path}`, { headers: await identity(side) });
  const text = await res.text();
  if (!res.ok) {
    let message = "Cannot reach the API. Start it and try again.";
    try { message = (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? message; } catch { /* keep the plain message */ }
    throw new Error(message);
  }
  return text;
}

// Last result of screens that ask to keep it. A full reload, as on sign-out, clears it.
const kept = new WeakMap<() => Promise<unknown>, unknown>();

/** With keep, coming back to a screen shows the last result at once and refreshes it quietly. Not for screens that pre-fill a form. */
export function useLoad<T>(load: () => Promise<T>, keep = false) {
  const [state, set] = useState<{ data?: T; error?: string }>(() => (keep && kept.has(load) ? { data: kept.get(load) as T } : {}));
  // Each screen passes a module-level or memoised function.
  const reload = useCallback(() => load().then((data) => { if (keep) kept.set(load, data); set({ data }); }, (e: Error) => set({ error: e.message })), [load, keep]);
  useEffect(() => { void reload(); }, [reload]);
  return { ...state, reload };
}

export type Me = { id?: string; photos?: boolean; name: string; phone: string | null; creatorProfile: { photoUrl?: string | null; area: string; niche: string; followers: number; avgViews?: number | null; engagementRate?: number | null; instagram: string; instagramStatus?: "none" | "waiting" | "verified"; instagramCode?: string; instagramWaiting?: boolean; followersCheckedOn?: string | null; bio: string; languages?: string; portfolio: string; reelPaise: number | null; storyPaise: number | null; postPaise: number | null } | null };
/** Both numbers are typed in by the creator, so screens say so. */
export const engagementText = (p: { avgViews?: number | null; engagementRate?: number | null }) =>
  [p.avgViews != null ? `${p.avgViews.toLocaleString("en-IN")} average reel views` : "", p.engagementRate != null ? `${p.engagementRate}% engagement` : ""].filter(Boolean).join(" · ");
/** Says where a follower count comes from. */
export const isSynced = (day?: string | null) => !!day?.startsWith("sync:");
const sourceDay = (day: string) => new Date(day.replace("sync:", "")).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const followerSource = (day?: string | null) => (day ? `${isSynced(day) ? "Synced from Instagram" : "Checked by Fusio"} on ${sourceDay(day)}` : "Self-reported");
/** The four setup steps, in the order both profile screens show them. */
export function profileSteps(c: Me["creatorProfile"] | undefined) {
  if (!c) return [false, false, false, false];
  return [!!(c.area && c.niche), !!c.instagram && c.followers != null, !!(c.bio && c.portfolio?.trim()), !!(c.reelPaise || c.storyPaise || c.postPaise)];
}
export function profileDone(c: Me["creatorProfile"] | undefined) {
  return profileSteps(c).filter(Boolean).length * 25;
}
export type ApiCampaign = { filled?: number; featured?: boolean; coverUrl?: string | null; logoUrl?: string | null; payments?: { onTime: number; late: number; overdue: number } | null; payType?: "paid" | "barter" | "mixed"; barter?: string; id: string; agencyId: string; agencyName: string; title: string; area: string; minPaise: number; maxPaise: number; spots: number; deadline: string; category?: string; deliverables?: string; minFollowers?: number; maxFollowers?: number | null; description?: string; city?: string; visitOn?: string | null; postBy?: string | null; submitBy?: string | null; usageRights?: string; payWithinDays?: number | null; agencyRating?: number | null; agencyReviews?: number; applicants?: number; agencyPaid?: number; agencyAbout?: string; agencyWebsite?: string };
export type Application = { id: string; status: string; quotePaise: number; campaignId: string; campaignTitle: string; agencyName: string; reviewed?: boolean; receivedRating?: number | null; receivedComment?: string | null; termsAcceptedAt?: string | null; postedAt?: string | null; verifiedAt?: string | null; paidAt?: string | null; exitReason?: string | null; step?: { kind: string; step: number; label: string } };
/** "4.5 out of 5 (2 reviews)", or a note that there are none. */
export const ratingText = (rating?: number | null, count?: number) => (count ? `${rating} out of 5 (${count} ${count === 1 ? "review" : "reviews"})` : "No reviews yet");
export type Options = { categories: string[]; cities: string[] };
export type Page<T> = { items: T[] };
/** Follows the cursor, so filters and counts cover the whole list. Stops at 10 pages (500 items). */
export async function apiAll<T>(side: Parameters<typeof api>[0], path: string): Promise<Page<T>> {
  const items: T[] = [];
  const url = `${path}${path.includes("?") ? "&" : "?"}limit=50`;
  let cursor: string | null | undefined;
  for (let page = 0; page < 10 && (page === 0 || cursor); page++) {
    const next: Page<T> & { nextCursor?: string | null } = await api(side, cursor ? `${url}&cursor=${cursor}` : url);
    items.push(...next.items);
    cursor = next.nextCursor;
  }
  return { items };
}
export const inr = (paise: number) => `\u20b9${(paise / 100).toLocaleString("en-IN")}`;
/** A quote of zero means barter. */
export const quoteText = (paise: number) => (paise ? inr(paise) : "Barter, no cash");

export function toCard(c: ApiCampaign): Campaign & { id: string; stars?: number | null; city: string; urgent: boolean; payType?: ApiCampaign["payType"]; barter?: string; coverUrl?: string | null; logoUrl?: string | null; featured?: boolean; spotsLeft?: number } {
  const s = slugs.find((x) => x.title === c.title);
  return {
    spotsLeft: c.filled === undefined ? undefined : Math.max(c.spots - c.filled, 0),
    stars: c.agencyReviews ? c.agencyRating : null,
    city: c.city?.trim() || "",
    urgent: new Date(c.deadline).getTime() - Date.now() < 2 * 86_400_000,
    id: c.id, slug: s?.slug ?? c.id, title: c.title, area: c.area, agency: c.agencyName, pay: c.payType === "barter" ? "Barter" : `${inr(c.minPaise)}-${inr(c.maxPaise)}`,
    payType: c.payType, barter: c.barter, coverUrl: c.coverUrl, logoUrl: c.logoUrl, featured: c.featured,
    deadline: new Date(c.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
    category: c.category && c.category !== "Other" ? c.category : "Other", work: c.deliverables || "Deliverables not listed",
    followers: c.minFollowers || c.maxFollowers ? `${(c.minFollowers ?? 0).toLocaleString("en-IN")}${c.maxFollowers ? ` to ${c.maxFollowers.toLocaleString("en-IN")}` : "+"} followers` : "Any follower count",
  };
}
