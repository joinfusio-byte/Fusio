"use client";
import Link from "next/link";
import { useEffect } from "react";
import { api, useLoad, type Me } from "../../../../lib/api";
import { PageHeader } from "@fusio/ui";
import { Pending } from "../../load";
import { AccountData } from "./account";
import { ProfileHero } from "./hero";
import { ProfileTabs } from "./tabs";
import "../../../../features/profile/profile.css";
import { InstagramCheck } from "./instagram";
import { InstagramConnection } from "./instagram-connect";
import { DeleteAccount } from "./delete";
import { ProfileForm } from "./form";

const load = () => api<Me & { agencies: unknown[] }>("creator", "/me").catch(() => null).then((me) => ({ me }));

export default function Profile() {
  const { data, error, reload } = useLoad(load, true);
  useEffect(() => {
    const refresh = () => void reload();
    addEventListener("profile-saved", refresh);
    return () => removeEventListener("profile-saved", refresh);
  }, [reload]);
  if (!data) return <Pending error={error} retry={reload} />;
  // Agency accounts have no creator profile, only their account settings.
  if (data.me && data.me.agencies.length && !data.me.creatorProfile) return (<div className="page page-narrow">
    <PageHeader title="Profile" />
    <Link className="btn btn-primary" href="/agency">Open agency dashboard</Link>
    <Link className="btn btn-secondary" href="/settings">Open settings</Link>
    <AccountData />
    <DeleteAccount />
  </div>);
  const c = data.me?.creatorProfile;
  return (
    <div className="page">
      <ProfileForm
        side={<><ProfileHero me={data.me} /><ProfileTabs on="edit" /></>}
        reachExtra={<><InstagramConnection hasProfile={!!c} /><InstagramCheck /></>}
        account={<><Link className="btn btn-secondary" href="/settings">Open settings</Link><AccountData /><DeleteAccount /></>}
      />
    </div>
  );
}
