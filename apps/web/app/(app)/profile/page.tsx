"use client";
import Link from "next/link";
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
  if (!data) return <Pending error={error} retry={reload} />;
  // Agency accounts have no creator profile, only their account settings.
  if (data.me && data.me.agencies.length && !data.me.creatorProfile) return (<>
    <h1>Your account</h1>
    <Link className="btn btn-outline" href="/agency">Agency dashboard</Link>
    <AccountData />
    <DeleteAccount />
  </>);
  return (<>
    <ProfileForm title="Your profile" />
    <PhotoField />
    <InstagramCheck />
    <div className="row" style={{ flexWrap: "wrap" }}>{[["/profile/preview", "View as agencies see it"], ["/notifications", "Notifications"], ["/saved", "Saved campaigns"], ["/deliverables", "Deliverables"]].map(([href, label]) => <Link key={href} className="btn btn-outline" href={href!}>{label}</Link>)}</div>
    <AccountData />
    <DeleteAccount />
  </>);
}
