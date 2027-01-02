"use client";
import { useState } from "react";
import { Alert, Badge, ButtonLink, DummyBadge, EmptyState, PageHeader, Section, Textarea, Thread } from "@fusio/ui";
import { api, apiAll, inr, quoteText, useLoad } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { payNote, postNote, workLabel, type Work } from "../../../../../lib/work";
import { appStep, BizPending, Confirm } from "../../../../../features/business/ui";

const load = async () => {
  const me = await api<{ agencies: { agencyId: string }[] }>("agency", "/me");
  return apiAll<Work>("agency", `/agencies/${me.agencies[0]?.agencyId}/deliverables`);
};

/** One sentence under the thread: who acts next. */
function whoActs(w: Work) {
  if (w.latest?.status === "submitted") return "Your turn: review the draft";
  if (w.latest?.status === "changes_requested") return "Waiting for their new link";
  if (w.status === "Selected" || w.status === "Content Submitted") return "Waiting for their draft";
  if (w.status === "Approved") return w.verifiedAt ? (w.quotePaise ? "Your turn: record payment" : "Nothing left to do") : w.postedAt || w.latest?.liveUrl ? "Your turn: verify the post" : "Waiting for the live post";
  return "Nothing left to do";
}

function Card({ w, first, send }: { w: Work; first: boolean; send: (path: string, method: string, body?: unknown) => void }) {
  const [note, setNote] = useState("");
  const review = (verdict: string) => send(`/deliverables/${w.latest!.id}/review`, "PATCH", { verdict, note: note || undefined });
  const step = appStep({ status: w.status, termsAcceptedAt: w.termsAcceptedAt, postedAt: w.postedAt, verifiedAt: w.verifiedAt, deliverableStatus: w.latest?.status, liveUrl: w.latest?.liveUrl });
  const main = `btn ${first ? "btn-primary" : "btn-soft"}`;
  return (
    <article className="card">
      <div className="row between">
        <Badge tone={w.status === "Paid" ? "paid" : w.latest?.status === "changes_requested" ? "warning" : "info"}>{workLabel(w)}</Badge>
        {isDummy(w.id) && <DummyBadge />}
      </div>
      <div className="col tight">
        <h3>{w.creatorName}</h3>
        <p className="muted small">{w.campaignTitle} · Quote {quoteText(w.quotePaise)}</p>
      </div>
      <Thread at={step.at} ended={step.ended} label={<b>{whoActs(w)}</b>} />
      {postNote(w) && <p className="small">{postNote(w)}</p>}
      {w.payBy && <p className="small">{payNote(w.payBy)}</p>}
      {w.latest && <a className="link" href={w.latest.url} target="_blank" rel="noreferrer noopener">{w.latest.url}</a>}
      {w.latest?.liveUrl && <p>Live post: <a className="link" href={w.latest.liveUrl} target="_blank" rel="noreferrer noopener">{w.latest.liveUrl}</a></p>}
      {w.latest?.status === "submitted" && <>
        <Textarea label="What should change?" rows={2} value={note} onChange={(e) => setNote(e.target.value)} hint="Needed only if you request changes." />
        <div className="row">
          <button type="button" className={main} onClick={() => review("approved")}>Approve draft</button>
          <button type="button" className="btn btn-secondary" disabled={!note.trim()} onClick={() => review("changes_requested")}>Request changes</button>
        </div>
      </>}
      {w.status === "Approved" && !w.postedAt && !w.latest?.liveUrl && <button type="button" className="btn btn-secondary" onClick={() => send(`/applications/${w.id}/posted`, "POST", {})}>Mark as posted</button>}
      {w.status === "Approved" && (w.postedAt || w.latest?.liveUrl) && !w.verifiedAt && <button type="button" className={main} onClick={() => send(`/applications/${w.id}/verified`, "POST")}>Mark as verified</button>}
      {w.status === "Approved" && w.quotePaise > 0 && <Confirm variant={first && w.verifiedAt ? "primary" : "secondary"} size="md" trigger="Mark as paid" title={`Mark ${inr(w.quotePaise)} as paid?`} onConfirm={() => send(`/applications/${w.id}/paid`, "POST")}>This only records that you paid {w.creatorName}. No money moves through Fusio.</Confirm>}
    </article>
  );
}

export default function AgencyDeliverables() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <BizPending error={error} retry={reload} title="Deliverables" stats={false} side={false} />;
  const send = (path: string, method: string, body?: unknown) => { setFailed(""); api("agency", path, method, body).then(reload, (x: Error) => setFailed(x.message)); };
  // Grouped by what the business has to do next.
  const review = data.items.filter((w) => w.latest?.status === "submitted");
  const pay = data.items.filter((w) => !review.includes(w) && w.status === "Approved" && w.quotePaise > 0);
  const rest = data.items.filter((w) => !review.includes(w) && !pay.includes(w));
  const first = review[0] ?? pay[0];
  return (<div className="page biz">
    <PageHeader title="Deliverables" sub={[review.length ? `${review.length} to review` : "", pay.length ? `${pay.length} to pay` : ""].filter(Boolean).join(" · ") || "Nothing waiting for you."} />
    {failed && <Alert tone="danger" title={failed} />}
    {!data.items.length && <EmptyState title="No selected creators yet" action={<ButtonLink href="/agency/applicants">Review applicants</ButtonLink>}>Select creators from your applicants and their content will appear here for review.</EmptyState>}
    {([["review", "To review", review], ["pay", "To pay", pay], ["rest", "Everyone else", rest]] as const).map(([id, title, items]) => items.length > 0 && <Section key={id} id={id} title={title}>
      <div className="biz-grid">{items.map((w) => <Card key={w.id} w={w} first={w === first} send={send} />)}</div>
    </Section>)}
  </div>);
}
