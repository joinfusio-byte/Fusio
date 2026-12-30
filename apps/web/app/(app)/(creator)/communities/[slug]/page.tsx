"use client";
import { use, useCallback } from "react";
import { EmptyState } from "@fusio/ui";
import { api, toCard, useLoad, type ApiCampaign, type Page, apiAll } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { Room } from "../../../../../features/circles/room";

export default function CommunityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const load = useCallback(async () => {
    const [mine, open] = await Promise.all([api<Page<ApiCampaign>>("creator", "/me/communities"), apiAll<ApiCampaign>("creator", "/campaigns")]);
    // Closed campaigns are only in the user's own list, which has no deadline or pay.
    const found = open.items.find((c) => toCard(c).slug === slug) ?? mine.items.find((c) => c.id === slug);
    return { id: found?.id };
  }, [slug]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return data.id ? <Room campaignId={data.id} side="creator" /> : <EmptyState title="Page not found" />;
}
