"use client";
import { followerSource, isSynced, inr } from "../../../../lib/api";

export type CardData = { name: string; area: string; niche: string; languages?: string; bio: string; portfolio: string; instagram: string; instagramVerified?: boolean; followers: number | null; followersCheckedOn?: string | null; avgViews?: number | null; engagementRate?: number | null; fromPaise: number | null; photoUrl?: string | null; reviewText?: string };

/** The creator card as verified agencies see it. While typing (live), links are plain text. */
export function AgencyCard({ data, live }: { data: CardData; live?: boolean }) {
  const handle = data.instagram.replace(/^@/, "");
  const links = data.portfolio.split(/\s+/).filter(Boolean).slice(0, 5);
  const number = (n: number | null | undefined, end = "") => (n == null ? "-" : new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n) + end);
  return (
    <article className="p7-card">
      <div className="p7-band" />
      <div className="p7-body">
        <div className="p7-avatar">{data.photoUrl ? <img src={data.photoUrl} alt={`Photo of ${data.name}`} /> : <span aria-hidden>{data.name[0]?.toUpperCase() ?? "?"}</span>}</div>
        <h2>{data.name || "Your name"}</h2>
        <p className="p7-muted">{[data.niche, data.area, data.languages].filter(Boolean).join(" · ")}</p>
        {handle && <p>{live ? `@${handle}` : <a href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noreferrer">@{handle} on Instagram</a>}{data.instagramVerified && <> <span className="badge b-selected">Verified</span></>}</p>}
        <dl className="p7-stats">
          <div><dt>Followers</dt><dd>{number(data.followers)}</dd></div>
          <div><dt>Avg views</dt><dd>{number(data.avgViews)}</dd></div>
          <div><dt>Engagement</dt><dd>{number(data.engagementRate, "%")}</dd></div>
        </dl>
        <p className="p7-muted">Followers: {followerSource(data.followersCheckedOn)}. Views and engagement: {isSynced(data.followersCheckedOn) ? "Synced from Instagram" : "Self-reported"}.</p>
        {data.reviewText && <p className="p7-muted">{data.reviewText}</p>}
        {data.bio && <><h3>About</h3><p>{data.bio}</p></>}
        {links.length > 0 && <><h3>Portfolio</h3><ul>{links.map((url, i) => <li key={i}>{live ? url : <a href={url} target="_blank" rel="noreferrer">{url}</a>}</li>)}</ul></>}
        {data.fromPaise !== null && <p className="p7-from"><span>Rates from</span><b>{inr(data.fromPaise)}</b></p>}
      </div>
    </article>
  );
}
