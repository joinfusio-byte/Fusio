"use client";
import { Hero } from "../hero";
import { Icon } from "../glyph";
import Link from "next/link";
import { useEffect } from "react";
import { api, profileDone, useLoad, type Me } from "../../../lib/api";
import { Pending } from "../load";
import { AccountData } from "./account";
import { PhotoAvatar } from "./photo";
import { Rail } from "./rail";
import { ProfileTabs } from "./tabs";
import "./p7.css";
import { InstagramCheck } from "./instagram";
import { InstagramConnection } from "./instagram-connect";
import { CreatorTools } from "./tools";
import { DeleteAccount } from "./delete";
import { ThemeChoice } from "../theme-choice";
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
  if (data.me && data.me.agencies.length && !data.me.creatorProfile) return (<>
    <h1>Profile</h1>
    <Link className="btn btn-outline" href="/agency">Agency dashboard</Link>
    <section className="card" aria-label="Appearance"><ThemeChoice /></section>
    <AccountData />
    <DeleteAccount />
  </>);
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
    const field = document.querySelector<HTMLElement>(`.profile-form [name="${name}"]`);
    field?.closest("details")?.setAttribute("open", "");
    field?.scrollIntoView({ block: "center" });
    field?.focus({ preventScroll: true });
  };
  const name = c ? data.me!.name : "";
  return (
    <div className="p7">
      <Hero title={<><span className="lt">Your</span> profile</>}>
        <div className="me-x">
          <PhotoAvatar name={name} />
          <div>
            <strong>{name || "Set up your profile"}</strong>
            {c && <p>{[c.instagram && `@${c.instagram}`, c.niche, c.area].filter(Boolean).join(" · ")}</p>}
          </div>
        </div>
      </Hero>
      <ProfileTabs on="edit" />
      <div className="p7-grid">
        <div className="p7-col">
          <section className="card p7-id" aria-label="Profile summary">
            {c ? <>
              <p><b>{done}%</b> complete</p>
              <progress max={100} value={done} aria-label="Profile completion" />
              {missing.length > 0 && <div className="p7-chips">{missing.map(([, field, label]) => <button key={field} type="button" onClick={() => jump(field)}>+ {label}</button>)}</div>}
            </> : <p className="p7-muted">Fill the form and save to get started.</p>}
            <p className="p7-safe">Your phone stays hidden until you are selected. Agencies see only your lowest rate until they shortlist you.</p>
          </section>
          <ul className="row-x">{([["/my-campaigns", "Applications", "clipboard"], ["/deliverables", "Deliverables", "send"], ["/saved", "Saved campaigns", "bookmark"], ["/notifications", "Notifications", "check"]] as const).map(([href, label, icon]) => <li key={href}><Link href={href}><i><Icon name={icon} /></i>{label}</Link></li>)}</ul>
          {c && <CreatorTools />}
          <InstagramConnection hasProfile={!!c} />
          <InstagramCheck />
          <ProfileForm />
          <section className="card" aria-label="Appearance"><ThemeChoice /></section>
          <details className="card sec">
            <summary>Account and privacy</summary>
            <div className="col"><AccountData /><DeleteAccount /></div>
          </details>
        </div>
        <Rail me={data.me} />
      </div>
    </div>
  );
}
