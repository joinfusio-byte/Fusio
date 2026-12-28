"use client";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, useLoad, type Page } from "../../../../lib/api";
import { Pending } from "../../load";
import { Room } from "../../communities/[slug]/room";

const load = async () => {
  const agencyId = (await api<{ agencies: { agencyId: string }[] }>("agency", "/me")).agencies[0]?.agencyId;
  const all = agencyId ? (await api<Page<{ id: string; title: string; status: string }>>("agency", `/agencies/${agencyId}/campaigns`)).items : [];
  return all.filter((c) => c.status !== "draft");
};

export default function AgencyCommunity() {
  const { data, error, reload } = useLoad(load);
  const [picked, setPicked] = useState("");
  if (!data) return <Pending error={error} retry={reload} />;
  const current = data.find((c) => c.id === picked) ?? data[0];
  if (!current) return <EmptyState title="No published campaign" />;
  return (<>
    <label>Campaign<select className="input" value={current.id} onChange={(e) => setPicked(e.target.value)}>{data.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <Room key={current.id} campaignId={current.id} side="agency" />
  </>);
}
