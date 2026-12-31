"use client";
import Link from "next/link";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { useEffect, useState } from "react";
import { api, inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { ShareButton } from "../../../share";
import { ImageField } from "../image-field";
import { load } from "../../../../../features/business/data";
import { PipelineCard, pipelineOrder } from "../../../../../features/business/pipeline";
import "../../../../../features/business/business.css";

export default function Campaigns() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  const [q, setQ] = useState("");
  // The header search lands here as ?q=, scoped to this business's campaigns.
  useEffect(() => { setQ(new URLSearchParams(location.search).get("q") ?? ""); }, []);
  const act = (path: string, body?: object) => { setFailed(""); api("agency", path, "POST", body).then(reload, (e: Error) => setFailed(e.message)); };
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, campaigns: allCampaigns, photos, assignments, assignable } = data;
  const campaigns = q ? allCampaigns.filter((c) => c.title.toLowerCase().includes(q.trim().toLowerCase())) : allCampaigns;
  return (<div className="bz">
    <h1>Your campaigns</h1>
    {agency && agency.approvalStatus !== "approved"
      ? <><Link className="btn btn-primary" href="/agency/new" aria-describedby="create-reason">Create campaign draft</Link>
        <p id="create-reason" className="muted small">Publishing unlocks after approval. You can save drafts now and publish them once approved.</p></>
      : <Link className="btn btn-primary" href="/agency/new">Create campaign</Link>}
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {q && <p role="status" className="muted small">{campaigns.length} {campaigns.length === 1 ? "campaign" : "campaigns"} matching “{q}”. <Link href="/agency/campaigns" onClick={() => setQ("")}>Show all</Link></p>}
    {assignments.length > 0 && (<>
      <h2>Assigned to you</h2>
      <div className="bz-grid">{assignments.map((a) => (
        <article key={a.id} className="bz-card">
          <span className="bz-pill">{a.assignmentStatus}</span>
          <h3>{a.title}</h3>
          <p>{a.brandName ? `From ${a.brandName}. ` : ""}Apply by {a.deadline}.{a.brandBudgetPaise != null ? ` Brand budget ${inr(a.brandBudgetPaise)}.` : ""}</p>
          {a.assignmentStatus === "pending" && <div className="row">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/campaigns/${a.id}/assignment/respond`, { accept: true })}>Accept assignment</button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/campaigns/${a.id}/assignment/respond`, { accept: false })}>Decline assignment</button>
          </div>}
        </article>
      ))}</div>
    </>)}
    {!allCampaigns.length && <EmptyState title="No campaigns yet"><p>{agency?.approvalStatus !== "approved" ? "Save your first draft now. Creators can apply once you are approved and publish it." : agency?.kind === "brand" ? "Post your first campaign yourself, or assign it to an agency, and creators can start applying." : "Post your first campaign and creators can start applying."}</p><Link className="btn btn-primary" href="/agency/new">{agency?.approvalStatus !== "approved" ? "Create campaign draft" : "Create campaign"}</Link></EmptyState>}
    <div className="bz-grid">{pipelineOrder(campaigns).map((c) => (
      <PipelineCard key={c.id} c={c} agency={agency?.kind === "agency"}>
        {photos && agency && agency.role !== "viewer" && c.status !== "closed" && <ImageField path={`/campaigns/${c.id}/cover`} url={c.coverUrl} name="cover photo" width={1200} height={675} onDone={reload} />}
        {c.status === "published" && <ShareButton id={c.id} title={c.title} />}
        {!c.removed && agency && agency.role !== "viewer" && <div className="row">
          {c.status === "draft" && (agency.role === "owner" || agency.role === "admin") && <ConfirmDialog trigger="Publish" title={`Publish ${c.title}?`} onConfirm={() => act(`/campaigns/${c.id}/publish`)}>Creators will be able to see it and apply. A published campaign cannot be edited.</ConfirmDialog>}
          {c.status === "paused" && (agency.role === "owner" || agency.role === "admin") && <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/campaigns/${c.id}/resume`)}>Resume</button>}
          {c.status === "published" && (agency.role === "owner" || agency.role === "admin") && <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/campaigns/${c.id}/pause`)}>Pause</button>}
          {(c.prOn || ((agency.role === "owner" || agency.role === "admin") && c.status !== "closed")) && <Link className="btn btn-outline btn-sm" href={`/agency/pr/${c.id}`}>{c.prOn ? "Open invited PR sheet" : "Invite a PR"}</Link>}
          {(c.status === "published" || c.status === "paused") && (agency.role === "owner" || agency.role === "admin") && <ConfirmDialog trigger="Close" title={`Close ${c.title}?`} onConfirm={() => act(`/campaigns/${c.id}/close`)}>No one else can apply. Waiting applications are marked Closed. This cannot be undone.</ConfirmDialog>}
        </div>}
        {agency?.kind === "brand" && c.assignmentStatus !== "accepted" && assignable.length > 0 && (
          <form className="col" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const rupees = Number(f.get("budget")); act(`/campaigns/${c.id}/assign`, { agencyId: String(f.get("agencyId")), ...(rupees > 0 ? { brandBudgetPaise: Math.round(rupees * 100) } : {}) }); }}>
            <p className="muted small">Assignment: {c.assignmentStatus ?? "none"}. The agency sees the budget; creators never do.</p>
            <label>Assign to agency<select className="input" name="agencyId" required>{assignable.map((a) => <option key={a.id} value={a.id}>{a.name}{a.category ? ` (${a.category})` : ""}</option>)}</select></label>
            <label>Brand budget in rupees (optional)<input className="input" name="budget" type="number" min={0} step={1} /></label>
            <button type="submit" className="btn btn-outline btn-sm">Assign agency</button>
          </form>
        )}
      </PipelineCard>
    ))}</div>
  </div>);
}
