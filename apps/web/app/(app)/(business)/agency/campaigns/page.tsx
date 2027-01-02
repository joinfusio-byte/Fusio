"use client";
import Link from "next/link";
import { Alert, Badge, ButtonLink, DummyBadge, EmptyState, PageHeader, Section } from "@fusio/ui";
import { useEffect, useState } from "react";
import { api, inr, useLoad } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { ShareButton } from "../../../share";
import { ImageField } from "../image-field";
import { load } from "../../../../../features/business/data";
import { PipelineCard, pipelineOrder } from "../../../../../features/business/pipeline";
import { BizPending, Confirm } from "../../../../../features/business/ui";
import { fmtDate } from "../../../../../lib/format";

export default function Campaigns() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");
  // The header search lands here as ?q=, scoped to this business's campaigns.
  // Publishing from the campaign form lands here as ?done=publish.
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    setQ(query.get("q") ?? "");
    if (query.get("done") === "publish") { setNote("Campaign published."); history.replaceState(null, "", location.pathname); }
  }, []);
  const act = (path: string, body?: object, message = "") => { setFailed(""); setNote(""); api("agency", path, "POST", body).then(() => reload().then(() => setNote(message)), (e: Error) => setFailed(e.message)); };
  if (!data) return <BizPending error={error} retry={reload} title="Your campaigns" />;
  const { agency, campaigns: allCampaigns, photos, assignments, assignable } = data;
  const campaigns = q ? allCampaigns.filter((c) => c.title.toLowerCase().includes(q.trim().toLowerCase())) : allCampaigns;
  const pending = !!agency && agency.approvalStatus !== "approved";
  const manage = agency?.role === "owner" || agency?.role === "admin";
  return (
    <div className="page biz">
      <PageHeader title="Your campaigns" sub={pending ? <span id="create-reason">Publishing unlocks after approval. You can save drafts now and publish them once approved.</span> : undefined}
        actions={<Link className="btn btn-primary" href="/agency/new" aria-describedby={pending ? "create-reason" : undefined}>{pending ? "Create campaign draft" : "Create campaign"}</Link>} />
      {failed && <Alert tone="danger" title={failed} />}
      {note && <Alert tone="success" title={note} />}
      {q && <p role="status" className="muted small">{campaigns.length} {campaigns.length === 1 ? "campaign" : "campaigns"} matching “{q}”. <Link className="link" href="/agency/campaigns" onClick={() => setQ("")}>Show all</Link></p>}
      {assignments.length > 0 && (
        <Section id="assigned" title="Assigned to you">
          <div className="biz-grid">{assignments.map((a) => (
            <article key={a.id} className="card">
              <div className="row">
                <Badge tone={a.assignmentStatus === "accepted" ? "success" : a.assignmentStatus === "pending" ? "warning" : "neutral"}>{a.assignmentStatus}</Badge>
                {isDummy(a.id) && <DummyBadge />}
              </div>
              <h3>{a.title}</h3>
              <p className="small muted">{a.brandName ? `From ${a.brandName}. ` : ""}Apply by {fmtDate(a.deadline)}.{a.brandBudgetPaise != null ? ` Brand budget ${inr(a.brandBudgetPaise)}.` : ""}</p>
              {a.assignmentStatus === "pending" && <div className="row">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/campaigns/${a.id}/assignment/respond`, { accept: true })}>Accept assignment</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => act(`/campaigns/${a.id}/assignment/respond`, { accept: false })}>Decline assignment</button>
              </div>}
            </article>
          ))}</div>
        </Section>
      )}
      {!allCampaigns.length && <EmptyState title="No campaigns yet">{pending ? "Save your first draft now. Creators can apply once you are approved and publish it." : agency?.kind === "brand" ? "Post your first campaign yourself, or assign it to an agency, and creators can start applying." : "Post your first campaign and creators can start applying."}</EmptyState>}
      {!agency && <ButtonLink href="/agency/new">Set up your business</ButtonLink>}
      <div className="biz-grid">{pipelineOrder(campaigns).map((c) => (
        <PipelineCard key={c.id} c={c} agency={agency?.kind === "agency"}
          tools={<>
            {c.status === "published" && <ShareButton id={c.id} title={c.title} />}
            {!c.removed && agency && agency.role !== "viewer" && <>
              {c.status === "draft" && manage && <Confirm size="sm" trigger="Publish" title={`Publish ${c.title}?`} onConfirm={() => act(`/campaigns/${c.id}/publish`, undefined, "Campaign published.")}>Creators will be able to see it and apply. A published campaign cannot be edited.</Confirm>}
              {c.status === "paused" && manage && <button type="button" className="btn btn-secondary btn-sm" onClick={() => act(`/campaigns/${c.id}/resume`, undefined, "Campaign resumed.")}>Resume</button>}
              {c.status === "published" && manage && <button type="button" className="btn btn-secondary btn-sm" onClick={() => act(`/campaigns/${c.id}/pause`, undefined, "Campaign paused.")}>Pause</button>}
              {(c.prOn || (manage && c.status !== "closed")) && <Link className="btn btn-secondary btn-sm" href={`/agency/pr/${c.id}`}>{c.prOn ? "Open invited PR sheet" : "Invite a PR"}</Link>}
              {(c.status === "published" || c.status === "paused") && manage && <Confirm variant="ghost" size="sm" danger trigger="Close" title={`Close ${c.title}?`} onConfirm={() => act(`/campaigns/${c.id}/close`, undefined, "Campaign closed.")}>No one else can apply. Waiting applications are marked Closed. This cannot be undone.</Confirm>}
            </>}
          </>}>
        {photos && agency && agency.role !== "viewer" && c.status !== "closed" && <ImageField path={`/campaigns/${c.id}/cover`} url={c.coverUrl} name="cover photo" width={1200} height={675} onDone={reload} />}
        {agency?.kind === "brand" && c.assignmentStatus !== "accepted" && assignable.length > 0 && (
          <form className="col" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const rupees = Number(f.get("budget")); act(`/campaigns/${c.id}/assign`, { agencyId: String(f.get("agencyId")), ...(rupees > 0 ? { brandBudgetPaise: Math.round(rupees * 100) } : {}) }); }}>
            <p className="muted small">Assignment: {c.assignmentStatus ?? "none"}. The agency sees the budget; creators never do.</p>
            <label className="field"><span className="label">Assign to agency</span><select className="input" name="agencyId" required defaultValue=""><option value="" disabled>Choose an agency</option>{assignable.map((a) => <option key={a.id} value={a.id}>{a.name}{a.category ? ` (${a.category})` : ""}</option>)}</select></label>
            <label className="field"><span className="label">Brand budget in rupees (optional)</span><input className="input" name="budget" type="number" min={0} step={1} /></label>
            <button type="submit" className="btn btn-secondary btn-sm">Assign agency</button>
          </form>
        )}
        </PipelineCard>
      ))}</div>
    </div>
  );
}
