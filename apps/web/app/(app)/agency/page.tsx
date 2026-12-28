"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../lib/api";
import { Pending } from "../load";
import { ProfileForm } from "./profile-form";

type Row = { id: string; title: string; status: string; spots: number; waiting: number; filled: number; toReview: number; toPay: number };
const load = async () => {
  const me = await api<{ agencies: { agencyId: string; name: string; role: string; about: string; website: string }[] }>("agency", "/me");
  const agency = me.agencies[0];
  return { agency, campaigns: agency ? (await api<{ items: Row[] }>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [] };
};

export default function Dashboard() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, campaigns } = data;
  if (!agency) return <EmptyState title="No agency yet"><Link className="btn btn-primary" href="/agency/new">Set up your agency</Link></EmptyState>;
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
        <div key={label} className="card col"><p className="muted small">{label}</p><h2>{value}</h2></div>
      ))}
    </div>
    {!campaigns.length && <EmptyState title="No campaigns yet" />}
    <div className="grid g2">{campaigns.map((c) => (
      <article key={c.id} className="card col">
        <h2>{c.title}</h2>
        <p className="muted small">{c.status}</p>
        <p>{c.filled} of {c.spots} spots filled · {c.waiting} waiting · {c.toReview} to review · {c.toPay} to pay</p>
        {c.status !== "draft" && <Link className="btn btn-soft" href="/agency/applicants" onClick={() => sessionStorage.setItem("agency-campaign", c.id)}>View applicants</Link>}
      </article>
    ))}</div>
    {(agency.role === "owner" || agency.role === "admin") && <ProfileForm agencyId={agency.agencyId} about={agency.about} website={agency.website} />}
  </>);
}
