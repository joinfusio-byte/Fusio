"use client";
import { use } from "react";
import { CampaignCard } from "../../../../../features/campaigns/card";
import { apiAll, toCard, useLoad, type ApiCampaign } from "../../../../../lib/api";
import { Room } from "../../../../../features/circles/room";

const load = () => apiAll<ApiCampaign>("creator", "/campaigns");

/** Open campaigns that target this circle, so pay and spots always match the campaign. */
function Campaigns({ ids }: { ids: string[] }) {
  const { data, error } = useLoad(load);
  if (!ids.length) return null;
  if (!data) return <p className="muted">{error ?? "Loading campaigns"}</p>;
  // Only campaigns the API returns for this creator render here; circle-only
  // PR briefs are never widened to a public surface by this page.
  const visible = data.items.filter((c) => ids.includes(c.id));
  if (!visible.length) return null;
  return (<>
    <h2>Campaigns for this circle</h2>
    <p className="rm-circle-note">Briefs posted for this circle stay here — circle-only PR briefs never appear on Discover.</p>
    <div className="cc-grid">{visible.map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
  </>);
}

export default function CirclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  return <Room circle={slug} side="creator">{(ids) => <Campaigns ids={ids} />}</Room>;
}
