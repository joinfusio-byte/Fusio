"use client";
import { useCallback, useState } from "react";
import { api, engagementText, inr, ratingText, useLoad, followerSource, isSynced } from "../../lib/api";
import { Pending } from "./load";
import { Figures, PassportSource, Stamps, type Stamp, type Summary } from "./passport-view";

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
  return (
    <article className="card col">
      {data.photoUrl && <img className="avatar xl" src={data.photoUrl} alt={`Photo of ${data.name}`} style={{ objectFit: "cover" }} />}
      <h1>{data.name}</h1>
      <p>{data.followers.toLocaleString("en-IN")} followers ({followerSource(data.followersCheckedOn)}) · {data.niche} · {data.area}</p>
      {engagementText(data) && <p>{engagementText(data)} ({isSynced(data.followersCheckedOn) ? "synced from Instagram" : "self-reported"})</p>}
      {data.reviews !== undefined && <p className="muted small">{ratingText(data.rating, data.reviews)}</p>}
      {data.fromPaise !== null && <p>Rates from {inr(data.fromPaise)}</p>}
      {data.instagram && <p><a href={`https://www.instagram.com/${data.instagram}/`} target="_blank" rel="noreferrer">@{data.instagram} on Instagram</a>{data.instagramVerified && <> <span className="badge b-selected">Verified</span></>}</p>}
      {data.languages && <p style={{ overflowWrap: "anywhere" }}>Languages: {data.languages}</p>}
      {data.bio && <p style={{ overflowWrap: "anywhere" }}>{data.bio}</p>}
      {data.passport && <section className="tl" aria-label="Work Passport"><h2>Work Passport</h2><Figures summary={data.passport.summary} /><PassportSource /><Stamps stamps={data.passport.stamps} /></section>}
      {data.portfolio && <><h2>Portfolio</h2><ul className="col">{data.portfolio.split("\n").map((url) => <li key={url} style={{ overflowWrap: "anywhere" }}><a href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul></>}
      {side === "agency" && data.photoUrl && (reported ? <p role="status" className="muted small">Photo reported.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={report}>Report photo</button>)}
      {failed && <p role="alert" className="msg err">{failed}</p>}
    </article>
  );
}
