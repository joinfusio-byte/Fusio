"use client";
import Link from "next/link";
import { useEffect } from "react";
import { api, useLoad, type Me } from "../../../lib/api";
import { Pending } from "../load";
import { AccountData } from "./account";
import { PhotoField } from "./photo";
import { InstagramCheck } from "./instagram";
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
  if (data.me && data.me.agencies.length && !data.me.creatorProfile) return (<>
    <h1>Profile</h1>
    <Link className="btn btn-outline" href="/agency">Agency dashboard</Link>
    <AccountData />
    <DeleteAccount />
  </>);
  const c = data.me?.creatorProfile;
  const extras = c ? [c.instagram, c.bio, c.languages, c.portfolio?.length, c.reelPaise, c.avgViews, c.engagementRate] : [];
  const done = c ? Math.round(40 + (60 * extras.filter(Boolean).length) / extras.length) : 0;
  return (
    <div className="profile-grid">
      <aside className="profile-side">
        {c && <div className="card col"><strong>Profile {done}% complete</strong><progress max={100} value={done} aria-label="Profile completion" /></div>}
        <PhotoField />
        <InstagramCheck />
        <div className="row">{[["/profile/preview", "View as agencies see it"], ["/notifications", "Notifications"], ["/saved", "Saved campaigns"], ["/deliverables", "Deliverables"]].map(([href, label]) => <Link key={href} className="btn btn-outline" href={href!}>{label}</Link>)}</div>
      </aside>
      <div className="profile-main">
        <ProfileForm title="Your profile" heading="h2" />
        <details className="card sec">
          <summary>Account and privacy</summary>
          <div className="col"><AccountData /><DeleteAccount /></div>
        </details>
      </div>
    </div>
  );
}
