"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, inr, useLoad, type Page } from "../../../../lib/api";
import { Pending } from "../../load";

type Applicant = { id: string; status: string; quotePaise: number; name: string; area: string; niche: string; followers: number; instagram: string; phone?: string; availableOn: string | null; message: string | null };
type Own = { id: string; title: string; status: string; spots: number };
const badge: Record<string, string> = { Applied: "b-applied", Shortlisted: "b-verified", Selected: "b-selected", Rejected: "b-rejected" };
const load = async () => {
  const me = await api<{ agencies: { agencyId: string }[] }>("agency", "/me");
  const agencyId = me.agencies[0]?.agencyId;
  const campaigns = agencyId ? (await api<Page<Own>>("agency", `/agencies/${agencyId}/campaigns`)).items.filter((c) => c.status !== "draft") : [];
  const wanted = sessionStorage.getItem("agency-campaign");
  const campaign = campaigns.find((c) => c.id === wanted) ?? campaigns.find((c) => c.title === "New Restaurant Launch") ?? campaigns[0];
  const list = campaign ? await api<Page<Applicant>>("agency", `/agencies/${agencyId}/campaigns/${campaign.id}/applications?limit=50`) : { items: [] };
  return { campaigns, campaign, list: list.items };
};

export default function Applicants() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { campaigns, campaign, list } = data;
  if (!campaign) return <EmptyState title="No published campaign" />;
  const set = (id: string, status: string) => { setFailed(""); api("agency", `/applications/${id}/status`, "PATCH", { status }).then(reload, (x: Error) => setFailed(x.message)); };
  return (<>
    <h1>Applicants · {campaign.title}</h1>
    <Link className="btn btn-soft" href="/agency/notifications">Agency notifications</Link>
    <Link className="btn btn-outline" href="/agency/deliverables">Review deliverables</Link>
    <label>Campaign<select className="input" value={campaign.id} onChange={(e) => { sessionStorage.setItem("agency-campaign", e.target.value); void reload(); }}>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <p role="status">{list.filter((a) => a.status === "Selected").length} of {campaign.spots} spots filled</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!list.length && <EmptyState title="No applicants yet" />}
    <div className="grid g2">{list.map((a) => (
      <article key={a.id} className="card col">
        <div className="row" style={{ justifyContent: "space-between" }}><h2>{a.name}</h2><span className={`badge ${badge[a.status] ?? "b-closed"}`}>{a.status}</span></div>
        <p>{a.followers.toLocaleString("en-IN")} followers · {a.niche} · {a.area} · Quote {inr(a.quotePaise)}</p>
        {a.instagram && <p><a href={`https://www.instagram.com/${a.instagram}/`} target="_blank" rel="noreferrer">@{a.instagram} on Instagram</a></p>}
        <p className="muted">{a.phone ? `Phone: ${a.phone}` : "Contact hidden"}</p>
        {a.availableOn && <p>Available from {a.availableOn}</p>}
        {a.message && <p style={{ overflowWrap: "anywhere" }}>{a.message}</p>}
        <div className="row">
          {a.status === "Applied" && <button className="btn btn-primary" onClick={() => set(a.id, "Shortlisted")}>Shortlist</button>}
          {a.status === "Shortlisted" && <ConfirmDialog trigger="Select" title={`Select ${a.name}?`} onConfirm={() => set(a.id, "Selected")}>This unlocks their contact details. Filling the last spot closes all other waiting applications.</ConfirmDialog>}
          {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog trigger="Reject" title={`Reject ${a.name}?`} onConfirm={() => set(a.id, "Rejected")}>They will see the application as rejected.</ConfirmDialog>}
        </div>
      </article>
    ))}</div>
  </>);
}
