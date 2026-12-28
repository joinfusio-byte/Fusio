"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { apiAll, toCard, useLoad, type ApiCampaign } from "../../../lib/api";
import { Pending } from "../load";

const load = () => apiAll<ApiCampaign>("creator", "/me/saved");

export default function Saved() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return (<>
    <h1>Saved campaigns</h1>
    {data.items.length ? <div className="grid g3">{data.items.map(toCard).map((c) => <CampaignCard key={c.id} c={c} />)}</div>
      : <EmptyState title="Nothing saved yet"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>}
  </>);
}
