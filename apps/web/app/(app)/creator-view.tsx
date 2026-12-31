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
  const source = isSynced(data.followersCheckedOn) ? "synced from Instagram" : "self-reported";
  return (
    <article className="cv">
      <header className="bz-hero">
        <div className="cv-head">
          {data.photoUrl && <img src={data.photoUrl} alt={`Photo of ${data.name}`} />}
          <div>
            <h1>{data.name}</h1>
            <p>{data.niche} · {data.area}</p>
            {data.instagram && <p><a href={`https://www.instagram.com/${data.instagram}/`} target="_blank" rel="noreferrer">@{data.instagram} on Instagram</a>{data.instagramVerified && <> <span className="badge b-selected">Verified</span></>}</p>}
          </div>
        </div>
      </header>
      <dl className="cv-stats">
        <div><dt>Followers ({followerSource(data.followersCheckedOn)})</dt><dd>{data.followers.toLocaleString("en-IN")}</dd></div>
        {engagementText(data) && <div><dt>Reach ({source})</dt><dd>{engagementText(data)}</dd></div>}
        {data.fromPaise !== null && <div><dt>Rates from</dt><dd>{inr(data.fromPaise)}</dd></div>}
        {data.reviews !== undefined && <div><dt>Rating</dt><dd>{ratingText(data.rating, data.reviews)}</dd></div>}
      </dl>
      <div className="cv-layout">
        <div>
          {data.passport && <section className="tl" aria-label="Work Passport"><h2>Work Passport</h2><Figures summary={data.passport.summary} /><PassportSource /><Stamps stamps={data.passport.stamps} /></section>}
        </div>
        <div className="card">
          <h2>About</h2>
          <p>{data.bio || "No description yet."}</p>
          {data.languages && <p>Languages: {data.languages}</p>}
          {data.portfolio && <><h2>Portfolio</h2><ul className="col">{data.portfolio.split("\n").map((url) => <li key={url} className="break-all"><a href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul></>}
          {side === "agency" && data.photoUrl && (reported ? <p role="status" className="muted small">Photo reported.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={report}>Report photo</button>)}
          {failed && <p role="alert" className="msg err">{failed}</p>}
        </div>
      </div>
    </article>
  );
}
