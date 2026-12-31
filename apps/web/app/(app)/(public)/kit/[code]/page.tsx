"use client";
// Public: anyone with the link. No sign-in and no contact details.
import Link from "next/link";
import { use, useCallback } from "react";
import { api, followerSource, inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { Figures, type Summary } from "../../../passport-view";

type Data = { name: string; area: string; niche: string; followers: number; followersCheckedOn: string | null; avgViews?: number | null; engagementRate?: number | null; portfolio: string[]; fromPaise: number | null; photoUrl: string | null; summary: Summary };

export default function MediaKit({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const load = useCallback(() => api<Data>("creator", `/kits/${encodeURIComponent(code)}`).catch((e: Error & { code?: string }) => {
    if (e.code === "NOT_FOUND") return null;
    throw e;
  }), [code]);
  const { data, error, reload } = useLoad(load);
  if (data === undefined) return error
    ? <div className="tl"><h1>Could not load</h1><p role="alert">{error}</p><button type="button" className="btn btn-primary" onClick={() => void reload()}>Try again</button></div>
    : <Pending retry={reload} />;
  if (data === null) return <div className="tl"><h1>This media kit is not available</h1><p>The creator may have turned it off or made a new link.</p><Link className="btn btn-outline" href="/home">Browse campaigns</Link></div>;
  return (
    <article className="tl">
      <div className="tl-person">
        {data.photoUrl && <img src={data.photoUrl} alt={`Photo of ${data.name}`} />}
        <div><h1>{data.name}</h1><p>{data.niche} · {data.area}</p></div>
      </div>
      <p><b>{data.followers.toLocaleString("en-IN")} followers</b> <span className="tl-muted">({followerSource(data.followersCheckedOn)})</span></p>
      {typeof data.avgViews === "number" && <p><b>{data.avgViews.toLocaleString("en-IN")} average reel views</b> <span className="tl-muted">(Synced from Instagram)</span></p>}
      {typeof data.engagementRate === "number" && <p><b>{data.engagementRate}% engagement</b> <span className="tl-muted">(Synced from Instagram)</span></p>}
      {data.fromPaise !== null && <p><b>Rates from {inr(data.fromPaise)}</b> <span className="tl-muted">(set by the creator)</span></p>}
      <h2>Work on Fusio</h2>
      <Figures summary={data.summary} />
      {data.portfolio.length > 0 && <><h2>Portfolio</h2><p className="tl-muted">Links added by the creator.</p><ul className="tl-links">{data.portfolio.map((url) => <li key={url} className="break-all"><a href={url} target="_blank" rel="noreferrer nofollow">{url}</a></li>)}</ul></>}
    </article>
  );
}
