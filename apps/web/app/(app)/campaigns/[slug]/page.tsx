"use client";
import Link from "next/link";
import { use, useCallback } from "react";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../../card";
import { toCard, useLoad, type ApiCampaign, type Application, apiAll } from "../../../../lib/api";
import { Pending } from "../../load";
import { Apply } from "./apply";

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const load = useCallback(async () => {
    const [list, mine] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), apiAll<Application>("creator", "/me/applications")]);
    const found = list.items.find((x) => toCard(x).slug === slug);
    return { found, application: mine.items.find((a) => a.campaignId === found?.id && !["Withdrawn", "Closed", "Cancelled"].includes(a.status)) };
  }, [slug]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { found, application } = data;
  if (!found) return <EmptyState title="This campaign is not open"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>;
  return <div className="grid g2" style={{ alignItems: "start" }}>
    <div className="col"><CampaignCard c={toCard(found)} action={false} />{(found.city || found.visitOn || found.postBy) && <section className="card col"><h2>Where and when</h2>{found.city && <p>City: {found.city}</p>}{found.visitOn && <p>Visit date: {day(found.visitOn)}</p>}{found.postBy && <p>Post by: {day(found.postBy)}</p>}</section>}{found.description && <section className="card col"><h2>About this campaign</h2><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{found.description}</p></section>}<Link className="btn btn-soft" href={`/communities/${slug}`}>Campaign community</Link></div>
    {application ? <div className="card col"><p role="status"><b>You applied.</b> Status: {application.status}</p><Link className="btn btn-primary" href="/my-campaigns">Track in My Campaigns</Link></div> : <Apply campaignId={found.id} onSent={reload} rights={found.usageRights} payDays={found.payWithinDays} />}
  </div>;
}
