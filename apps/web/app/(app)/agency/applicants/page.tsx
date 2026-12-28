"use client";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, inr, useLoad, type ApiCampaign, type Page } from "../../../../lib/api";
import { Pending } from "../../load";

type Applicant = { id: string; status: string; quotePaise: number; name: string; area: string; niche: string; followers: number; phone?: string };
const badge: Record<string, string> = { Applied: "b-applied", Shortlisted: "b-verified", Selected: "b-selected", Rejected: "b-rejected" };
// One campaign for now: the API cannot list an agency's own campaigns yet.
const load = async () => {
  const [me, open] = await Promise.all([api<{ agencies: { agencyId: string }[] }>("agency", "/me"), api<Page<ApiCampaign>>("agency", "/campaigns?limit=50")]);
  const campaign = open.items.find((c) => c.agencyId === me.agencies[0]?.agencyId && c.title === "New Restaurant Launch");
  const list = campaign ? await api<Page<Applicant>>("agency", `/agencies/${campaign.agencyId}/campaigns/${campaign.id}/applications?limit=50`) : { items: [] };
  return { campaign, list: list.items };
};

export default function Applicants() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { campaign, list } = data;
  if (!campaign) return <EmptyState title="No open campaign" />;
  const set = (id: string, status: string) => { setFailed(""); api("agency", `/applications/${id}/status`, "PATCH", { status }).then(reload, (x: Error) => setFailed(x.message)); };
  return (<>
    <h1>Applicants · {campaign.title}</h1>
    <p role="status">{list.filter((a) => a.status === "Selected").length} of {campaign.spots} spots filled</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!list.length && <EmptyState title="No applicants yet" />}
    <div className="grid g2">{list.map((a) => (
      <article key={a.id} className="card col">
        <div className="row" style={{ justifyContent: "space-between" }}><h2>{a.name}</h2><span className={`badge ${badge[a.status] ?? "b-closed"}`}>{a.status}</span></div>
        <p>{a.followers.toLocaleString("en-IN")} followers · {a.niche} · {a.area} · Quote {inr(a.quotePaise)}</p>
        <p className="muted">{a.phone ? `Phone (sample): ${a.phone}` : "Contact hidden"}</p>
        <div className="row">
          {a.status === "Applied" && <button className="btn btn-primary" onClick={() => set(a.id, "Shortlisted")}>Shortlist</button>}
          {a.status === "Shortlisted" && <ConfirmDialog trigger="Select" title={`Select ${a.name}?`} onConfirm={() => set(a.id, "Selected")}>This unlocks their contact details.</ConfirmDialog>}
          {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog trigger="Reject" title={`Reject ${a.name}?`} onConfirm={() => set(a.id, "Rejected")}>They will see the application as rejected.</ConfirmDialog>}
        </div>
      </article>
    ))}</div>
  </>);
}
