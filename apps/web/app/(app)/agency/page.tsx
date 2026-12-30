"use client";
import Link from "next/link";
import { CountUp, EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../lib/api";
import { Pending } from "../load";
import { ShareButton } from "../share";
import { ProfileForm } from "./profile-form";
import { ImageField } from "./image-field";

type Row = { id: string; title: string; status: string; removed?: boolean; spots: number; waiting: number; filled: number; toReview: number; toPay: number; coverUrl?: string | null };
const load = async () => {
  const me = await api<{ photos?: boolean; agencies: { agencyId: string; name: string; role: string; about: string; website: string; logoUrl?: string | null }[] }>("agency", "/me");
  const agency = me.agencies[0];
  return { agency, photos: me.photos, campaigns: agency ? (await api<{ items: Row[] }>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [] };
};

export default function Dashboard() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, campaigns, photos } = data;
  if (!agency) return <EmptyState title="No business yet"><Link className="btn btn-primary" href="/agency/new">Set up your agency</Link></EmptyState>;
  const total = (key: "waiting" | "toReview" | "toPay") => campaigns.reduce((sum, c) => sum + c[key], 0);
  return (<>
    <h1>{agency.name}</h1>
    <div className="row">
      <Link className="btn btn-primary" href="/agency/new">New campaign</Link>
      <Link className="btn btn-outline" href="/agency/deliverables">Deliverables</Link>
      <Link className="btn btn-outline" href="/agency/team">Team</Link>
    </div>
    <div className="grid g3">
      {([["Applicants waiting", total("waiting")], ["Content to review", total("toReview")], ["Approved, not marked paid", total("toPay")]] as const).map(([label, value]) => (
        <div key={label} className="card col"><p className="muted small">{label}</p><h2><CountUp value={value} /></h2></div>
      ))}
    </div>
    {!campaigns.length && <EmptyState title="No campaigns yet" />}
    <div className="grid g2">{campaigns.map((c) => (
      <article key={c.id} className="card col">
        <h2>{c.title}</h2>
        <p className="muted small">{c.removed ? "Removed by Fusio" : c.status}</p>
        <p>{c.filled} of {c.spots} spots filled · {c.waiting} waiting · {c.toReview} to review · {c.toPay} to pay</p>
        {photos && agency.role !== "viewer" && c.status !== "closed" && <ImageField path={`/campaigns/${c.id}/cover`} url={c.coverUrl} name="cover photo" width={1200} height={675} onDone={reload} />}
        {c.status === "published" && <ShareButton id={c.id} title={c.title} />}
        {c.status !== "draft" && <Link className="btn btn-soft" href="/agency/applicants" onClick={() => sessionStorage.setItem("agency-campaign", c.id)}>View applicants</Link>}
      </article>
    ))}</div>
    {photos && (agency.role === "owner" || agency.role === "admin") && <section className="card col" aria-label={(agency as { kind?: string }).kind === "brand" ? "Business logo" : "Agency logo"}><h2>{(agency as { kind?: string }).kind === "brand" ? "Business logo" : "Agency logo"}</h2><p className="muted small">Creators see this on your campaigns.</p><ImageField path={`/agencies/${agency.agencyId}/logo`} url={agency.logoUrl} name="logo" width={512} height={512} onDone={reload} /></section>}
    {(agency.role === "owner" || agency.role === "admin") && <ProfileForm agencyId={agency.agencyId} about={agency.about} website={agency.website} />}
  </>);
}
