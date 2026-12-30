"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";

type Mine = { items: { campaignId: string; title: string; area: string; agencyName: string; rows: number }[] };
const load = () => api<Mine>("creator", "/pr");

export default function PrHome() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <div className="ph"><h1>Your shortlists</h1><Pending noTitle error={error} retry={reload} /></div>;
  return (<div className="ph">
    <header className="bz-hero"><h1>Your shortlists</h1><p>{data.items.length} {data.items.length === 1 ? "campaign" : "campaigns"}</p></header>
    {!data.items.length && <EmptyState title="No shortlists yet. Open the invite link an agency or brand sent you." />}
    <div className="grid g2">{data.items.map((c) => (
      <article key={c.campaignId} className="card col">
        <h2>{c.title}</h2>
        <p className="muted">{c.agencyName} · {c.area}</p>
        <p><b>{c.rows}</b> {c.rows === 1 ? "creator" : "creators"} listed</p>
        <Link className="btn btn-primary" href={`/pr/${c.campaignId}`}>Open sheet</Link>
      </article>
    ))}</div>
  </div>);
}
