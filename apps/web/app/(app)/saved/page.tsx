"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { campaigns } from "../../data";
import { saved } from "../save";

export default function Saved() {
  const list = campaigns.filter((c) => saved.has(c.slug));
  return (<>
    <h1>Saved campaigns</h1>
    {list.length ? <div className="grid g3">{list.map((c) => <CampaignCard key={c.slug} c={c} />)}</div>
      : <EmptyState title="Nothing saved yet"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>}
  </>);
}
