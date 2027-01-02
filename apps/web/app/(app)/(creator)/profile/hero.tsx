"use client";
import { profileDone, profileSteps, type Me } from "../../../../lib/api";
import { PhotoAvatar } from "./photo";

/** The top card, the same on Edit and Preview. The step list shows what is next. */
export function ProfileHero({ me }: { me: Me | null }) {
  const c = me?.creatorProfile;
  const name = c ? me!.name : "";
  const steps = profileSteps(c);
  const done = profileDone(c);
  return (
    <header className="card col">
      <div className="pf-who">
        <PhotoAvatar name={name} />
        <div>
          <h1>{name ? <b>{name}</b> : <>Set up your <b>profile</b></>}</h1>
          {c && <p className="muted small">{[c.instagram && `@${c.instagram}`, c.niche, c.area].filter(Boolean).join(" · ")}</p>}
        </div>
      </div>
      {c ? <div className="col" aria-label="Profile summary" role="group">
        <div className="pf-meter"><span>{steps.filter(Boolean).length} of 4 complete</span><b>{done}%</b><progress max={100} value={done} aria-label="Profile completion" /></div>
      </div> : <p>Fill the form below and save to get started.</p>}
    </header>
  );
}
