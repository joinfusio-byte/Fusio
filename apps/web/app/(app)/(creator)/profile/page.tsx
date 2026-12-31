"use client";
import Link from "next/link";
import { useEffect } from "react";
import { api, profileDone, useLoad, type Me } from "../../../../lib/api";
import { Pending } from "../../load";
import { AccountData } from "./account";
import { PhotoAvatar } from "./photo";
import { Rail } from "./rail";
import { ProfileTabs } from "./tabs";
import "../../../../features/profile/profile.css";
import { InstagramCheck } from "./instagram";
import { InstagramConnection } from "./instagram-connect";
import { DeleteAccount } from "./delete";
import { ProfileForm } from "./form";

const load = () => api<Me & { agencies: unknown[] }>("creator", "/me").catch(() => null).then((me) => ({ me }));

export default function Profile() {
  const { data, error, reload } = useLoad(load);
  useEffect(() => {
    const refresh = () => void reload();
    addEventListener("profile-saved", refresh);
    return () => removeEventListener("profile-saved", refresh);
  }, [reload]);
  if (!data) return <Pending error={error} retry={reload} />;
  // Agency accounts have no creator profile, only their account settings.
  if (data.me && data.me.agencies.length && !data.me.creatorProfile) return (<div className="pf">
    <h1>Profile</h1>
    <Link className="btn btn-primary" href="/agency">Agency dashboard</Link>
    <AccountData />
    <DeleteAccount />
  </div>);
  const c = data.me?.creatorProfile;
  const done = profileDone(c);
  // Missing items, most important first. Each one jumps to its field.
  const missing = c ? ([
    [!c.instagram, "instagram", "Instagram username"],
    [!c.reelPaise, "reel", "Reel rate"],
    [!c.avgViews, "avgViews", "Reel views"],
    [!c.engagementRate, "engagementRate", "Engagement rate"],
    [!c.portfolio?.length, "portfolio", "Portfolio"],
    [!c.bio, "bio", "About you"],
    [!c.languages, "languages", "Languages"],
  ] as const).filter(([empty]) => empty) : [];
  const jump = (name: string) => {
    dispatchEvent(new CustomEvent("profile-jump", { detail: name }));
    const field = document.querySelector<HTMLElement>(`.profile-form [name="${name}"]`);
    field?.closest("details")?.setAttribute("open", "");
    field?.scrollIntoView({ block: "center" });
    field?.focus({ preventScroll: true });
  };
  const name = c ? data.me!.name : "";
  const [first] = missing;
  return (
    <div className="pf">
      <header className="pf-hero">
        <div className="pf-who">
          <PhotoAvatar name={name} />
          <div>
            <h1>{name ? <b>{name}</b> : <>Set up your <b>profile</b></>}</h1>
            {c && <p>{[c.instagram && `@${c.instagram}`, c.niche, c.area].filter(Boolean).join(" · ")}</p>}
          </div>
        </div>
        {c ? <div className="col" aria-label="Profile summary" role="group">
          <div className="pf-meter"><span>Profile complete</span><b>{done}%</b><progress max={100} value={done} aria-label="Profile completion" /></div>
          {first && <div className="pf-actions">
            <button type="button" className="btn btn-primary" onClick={() => jump(first[1])}>Add {first[2].toLowerCase()}</button>
          </div>}
        </div> : <p>Fill the form below and save to get started.</p>}
      </header>
      <ProfileTabs on="edit" />
      <div className="pf-grid">
        <div className="p7-col">
          <ProfileForm
            reachExtra={<><InstagramConnection hasProfile={!!c} /><InstagramCheck /></>}
            account={<><AccountData /><DeleteAccount /></>}
          />
        </div>
        <Rail me={data.me} />
      </div>
    </div>
  );
}
