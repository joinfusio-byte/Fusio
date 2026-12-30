"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../lib/api";
import { Pending } from "../load";

type Mine = { items: { campaignId: string; title: string; area: string; agencyName: string; rows: number }[] };
const load = () => api<Mine>("creator", "/pr");

export default function PrHome() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <><h1><span className="lt">Your</span> shortlists</h1><Pending noTitle error={error} retry={reload} /></>;
  return (<>
    <h1><span className="lt">Your</span> shortlists</h1>
    {!data.items.length && <EmptyState title="No shortlists yet. Open the invite link an agency or brand sent you." />}
    {data.items.map((c) => (
      <article key={c.campaignId} className="card col">
        <h2>{c.title}</h2>
        <p className="muted">{c.agencyName} · {c.area} · {c.rows} {c.rows === 1 ? "creator" : "creators"}</p>
        <Link className="btn btn-primary" href={`/pr/${c.campaignId}`}>Open sheet</Link>
      </article>
    ))}
  </>);
}
