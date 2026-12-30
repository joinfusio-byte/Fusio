"use client";
import { useEffect, useState } from "react";
import type { Me } from "../../../../lib/api";
import { AgencyCard } from "./card";

/** Desktop preview beside the form. It follows what is typed, before saving. */
export function Rail({ me }: { me: Me | null }) {
  const [v, setV] = useState<Record<string, string>>();
  useEffect(() => {
    const draft = (e: Event) => setV((e as CustomEvent<Record<string, string>>).detail);
    addEventListener("profile-draft", draft);
    return () => removeEventListener("profile-draft", draft);
  }, []);
  if (!v) return null;
  const c = me?.creatorProfile;
  const number = (k: string) => (v[k] ? Number(v[k]) : null);
  const rates = ["reel", "story", "post"].map((k) => Number(v[k])).filter(Boolean);
  // A changed username or follower count is no longer checked.
  const sameName = !!c && (v.instagram ?? "").replace(/^@/, "") === c.instagram;
  return (
    <aside className="p7-rail" aria-label="Live preview">
      <p className="p7-muted">How agencies see you</p>
      <AgencyCard live data={{ name: v.name ?? "", area: v.area ?? "", niche: v.niche ?? "", languages: v.languages, bio: v.bio ?? "", portfolio: v.portfolio ?? "", instagram: v.instagram ?? "", instagramVerified: sameName && c?.instagramStatus === "verified", followers: number("followers"), followersCheckedOn: sameName && c?.followers === number("followers") ? c.followersCheckedOn : null, avgViews: number("avgViews"), engagementRate: number("engagementRate"), fromPaise: rates.length ? Math.round(Math.min(...rates) * 100) : null, photoUrl: c?.photoUrl }} />
    </aside>
  );
}
