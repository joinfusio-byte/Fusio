// Sample community content. Nothing here is real or saved.
import type { Tab } from "../lib/community";

export type Reply = { author: string; body: string; agency?: boolean };
export type Post = { id: string; tab: Tab; author: string; meta: string; body: string; votes: number; agency?: boolean; pinned?: boolean; removed?: boolean; replies: Reply[] };

export const members: Record<string, number> = { "new-restaurant-launch": 24, "salon-makeover": 17, "weekend-fashion-edit": 31 };

export function samplePosts(agency: string): Post[] {
  const by = { author: agency, meta: "2h ago", agency: true, votes: 0, replies: [] };
  return [
    { ...by, id: "a1", tab: "Announcements", pinned: true, body: "Please read the brief fully before the shoot. Content must be marked as a paid partnership." },
    { ...by, id: "a2", tab: "Announcements", body: "We will post shortlist updates here." },
    { id: "d1", tab: "Discussion", author: "Meera (sample)", meta: "Food · 1h ago", votes: 5, body: "Is anyone else coming from Saibaba Colony? Happy to share a ride.", replies: [{ author: "Arun (sample)", body: "I am nearby, count me in." }] },
    { id: "q1", tab: "Q&A", author: "Arun (sample)", meta: "Lifestyle · 3h ago", votes: 12, body: "When is payment made?", replies: [{ author: agency, agency: true, body: "Within 15 days of content approval." }] },
    { id: "q2", tab: "Q&A", author: "Meera (sample)", meta: "Food · 40m ago", votes: 2, body: "Can we bring a plus-one to the shoot?", replies: [] },
    { ...by, id: "s1", tab: "Selected", body: "Selected creators: the shoot time and entry instructions will be shared here." },
  ];
}
