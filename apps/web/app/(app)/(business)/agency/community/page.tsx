"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState, PageHeader, Select } from "@fusio/ui";
import { api, useLoad, apiAll } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { Room } from "../../../../../features/circles/room";

const load = async () => {
  const agencyId = (await api<{ agencies: { agencyId: string }[] }>("agency", "/me")).agencies[0]?.agencyId;
  const all = agencyId ? (await apiAll<{ id: string; title: string; status: string }>("agency", `/agencies/${agencyId}/campaigns`)).items : [];
  return all.filter((c) => c.status !== "draft");
};

export default function AgencyCommunity() {
  const { data, error, reload } = useLoad(load);
  const [picked, setPicked] = useState("");
  if (!data) return <Pending error={error} retry={reload} />;
  const current = data.find((c) => c.id === picked) ?? data[0];
  if (!current) return (<div className="page"><PageHeader title="Circles" /><EmptyState title="No published campaign yet" action={<Link className="btn btn-primary" href="/agency/campaigns">Open campaigns</Link>}>Publish a campaign and its room for selected creators appears here.</EmptyState></div>);
  const intro = (<>
    <PageHeader title="Circles" sub="Campaign rooms for the creators on each campaign." />
    <Select label="Campaign" value={current.id} onChange={setPicked} options={data.map((c) => [c.id, c.title] as const)} />
  </>);
  return <Room key={current.id} campaignId={current.id} side="agency" intro={intro} />;
}
