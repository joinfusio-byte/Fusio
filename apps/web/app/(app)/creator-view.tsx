"use client";
import { useCallback, useState } from "react";
import { Alert, Avatar, Badge, PageHeader, Stat } from "@fusio/ui";
import { api, inr, ratingText, useLoad, followerSource, isSynced } from "../../lib/api";
import { Pending } from "./load";
import { Figures, PassportSource, Stamps, type Stamp, type Summary } from "./passport-view";
import "../../features/business/biz.css";

type Profile = { avgViews?: number | null; engagementRate?: number | null; name: string; area: string; niche: string; followers: number; instagram: string; instagramVerified?: boolean; followersCheckedOn?: string | null; bio: string; languages?: string; portfolio: string; fromPaise: number | null; photoUrl: string | null; rating?: number | null; reviews?: number; passport?: { summary: Summary; stamps: Stamp[] } };

/** A creator's profile as verified agencies see it. The id "me" is the creator's own preview. */
export function CreatorView({ id }: { id: string }) {
  const side = id === "me" ? "creator" : "agency";
  const load = useCallback(() => api<Profile>(side, `/creators/${id}`), [side, id]);
  const { data, error, reload } = useLoad(load);
  const [reported, setReported] = useState(false);
  const [failed, setFailed] = useState("");
  if (!data) return <Pending error={error} retry={reload} />;
  const report = () => { setFailed(""); api(side, `/creators/${id}/photo/report`, "POST", { reason: "Reported from a creator profile" }).then(() => setReported(true), (e: Error) => setFailed(e.message)); };
  const source = isSynced(data.followersCheckedOn) ? "synced from Instagram" : "self-reported";
  return (
    <div className="page biz">
      <PageHeader title={data.name} sub={`${data.niche} · ${data.area}`}>
        <div className="biz-person">
          {data.photoUrl ? <span className="avatar xl"><img src={data.photoUrl} alt={`Photo of ${data.name}`} /></span> : <Avatar name={data.name} size="xl" />}
          {data.instagram && <a className="link" href={`https://www.instagram.com/${data.instagram}/`} target="_blank" rel="noreferrer">@{data.instagram} on Instagram</a>}
          {data.instagram && data.instagramVerified && <Badge tone="verified">Verified</Badge>}
        </div>
      </PageHeader>
      <div className="stats">
        <Stat label={`Followers (${followerSource(data.followersCheckedOn)})`} value={data.followers.toLocaleString("en-IN")} />
        {data.avgViews != null && <Stat label={`Average reel views (${source})`} value={data.avgViews.toLocaleString("en-IN")} />}
        {data.engagementRate != null && <Stat label={`Engagement (${source})`} value={`${data.engagementRate}%`} />}
        {data.fromPaise !== null && <Stat label="Rates from" value={inr(data.fromPaise)} />}
        {data.reviews !== undefined && <Stat label="Rating" value={data.reviews ? data.rating : "None"} note={ratingText(data.rating, data.reviews)} />}
      </div>
      <div className="biz-two">
        {data.passport ? <section className="col" aria-label="Work Passport"><h2>Work Passport</h2><Figures summary={data.passport.summary} /><PassportSource /><Stamps stamps={data.passport.stamps} /></section> : <div />}
        <section className="card" aria-label="About">
          <h2>About</h2>
          <p>{data.bio || "No description yet."}</p>
          {data.languages && <p>Languages: {data.languages}</p>}
          {data.portfolio && <><h2>Portfolio</h2><ul className="col tight">{data.portfolio.split("\n").map((url) => <li key={url}><a className="link" href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul></>}
          {side === "agency" && data.photoUrl && (reported ? <p role="status" className="muted small">Photo reported.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={report}>Report photo</button>)}
          {failed && <Alert tone="danger" title={failed} />}
        </section>
      </div>
    </div>
  );
}
