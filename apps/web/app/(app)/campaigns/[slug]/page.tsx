"use client";
import Link from "next/link";
import { use, useCallback } from "react";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../../card";
import { campaigns as samples } from "../../../data";
import { api, toCard, useLoad, type ApiCampaign, type Application, type Page } from "../../../../lib/api";
import { Pending } from "../../load";
import { Apply } from "./apply";

export default function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const load = useCallback(async () => {
    const [list, mine] = await Promise.all([api<Page<ApiCampaign>>("creator", "/campaigns?limit=50"), api<Page<Application>>("creator", "/me/applications?limit=50")]);
    const found = list.items.find((x) => toCard(x).slug === slug);
    return { found, application: mine.items.find((a) => a.campaignId === found?.id && a.status !== "Withdrawn") };
  }, [slug]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { found, application } = data;
  if (!found) return <EmptyState title="This campaign is not open"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>;
  return <div className="grid g2" style={{ alignItems: "start" }}>
    <div className="col"><CampaignCard c={toCard(found)} action={false} />{samples.some((s) => s.slug === slug) && <Link className="btn btn-soft" href={`/communities/${slug}`}>Campaign community</Link>}</div>
    {application ? <div className="card col"><p role="status"><b>You applied.</b> Status: {application.status}</p><Link className="btn btn-primary" href="/my-campaigns">Track in My Campaigns</Link></div> : <Apply campaignId={found.id} onSent={reload} />}
  </div>;
}
