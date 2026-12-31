"use client";
import { useState } from "react";
import Link from "next/link";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, apiAll, inr, quoteText, useLoad } from "../../../../../lib/api";
import { payNote, postNote, workLabel, type Work } from "../../../../../lib/work";
import { Pending } from "../../../load";

const load = async () => {
  const me = await api<{ agencies: { agencyId: string }[] }>("agency", "/me");
  return apiAll<Work>("agency", `/agencies/${me.agencies[0]?.agencyId}/deliverables`);
};

function Card({ w, send }: { w: Work; send: (path: string, method: string, body?: unknown) => void }) {
  const [note, setNote] = useState("");
  const review = (verdict: string) => send(`/deliverables/${w.latest!.id}/review`, "PATCH", { verdict, note: note || undefined });
  return (
    <article className="card col">
      <h3>{w.creatorName}</h3>
      <p className="muted">{w.campaignTitle} · Quote {quoteText(w.quotePaise)}</p>
      <span className="badge b-applied">{workLabel(w)}</span>
      {postNote(w) && <p>{postNote(w)}</p>}
      {w.payBy && <p>{payNote(w.payBy)}</p>}
      {w.latest && <a href={w.latest.url} target="_blank" rel="noreferrer noopener" className="break-all">{w.latest.url}</a>}
      {w.latest?.liveUrl && <p>Live post: <a href={w.latest.liveUrl} target="_blank" rel="noreferrer noopener" className="break-all">{w.latest.liveUrl}</a></p>}
      {w.latest?.status === "submitted" && <>
        <label>What should change?<textarea className="input" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => review("approved")}>Approve draft</button>
          <button type="button" className="btn btn-outline" disabled={!note.trim()} onClick={() => review("changes_requested")}>Request changes</button>
        </div>
      </>}
      {w.status === "Approved" && !w.postedAt && !w.latest?.liveUrl && <button type="button" className="btn btn-primary" onClick={() => send(`/applications/${w.id}/posted`, "POST", {})}>Mark as posted</button>}
      {w.status === "Approved" && (w.postedAt || w.latest?.liveUrl) && !w.verifiedAt && <button type="button" className="btn btn-primary" onClick={() => send(`/applications/${w.id}/verified`, "POST")}>Mark as verified</button>}
      {w.status === "Approved" && w.quotePaise > 0 && <ConfirmDialog trigger="Mark as paid" title={`Mark ${inr(w.quotePaise)} as paid?`} onConfirm={() => send(`/applications/${w.id}/paid`, "POST")}>This only records that you paid {w.creatorName}. No money moves through Fusio.</ConfirmDialog>}
    </article>
  );
}

export default function AgencyDeliverables() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const send = (path: string, method: string, body?: unknown) => { setFailed(""); api("agency", path, method, body).then(reload, (x: Error) => setFailed(x.message)); };
  // Grouped by what the business has to do next.
  const review = data.items.filter((w) => w.latest?.status === "submitted");
  const pay = data.items.filter((w) => !review.includes(w) && w.status === "Approved" && w.quotePaise > 0);
  const rest = data.items.filter((w) => !review.includes(w) && !pay.includes(w));
  return (<div className="dv">
    <header className="bz-hero"><h1>Deliverables</h1>{(review.length > 0 || pay.length > 0) && <p>{[review.length ? `${review.length} to review` : "", pay.length ? `${pay.length} to pay` : ""].filter(Boolean).join(" · ")}</p>}</header>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="No selected creators yet"><p>Select creators from your applicants and their content will appear here for review.</p><Link className="btn btn-primary" href="/agency/applicants">Review applicants</Link></EmptyState>}
    {([["To review", review], ["To pay", pay], ["Everyone else", rest]] as const).map(([title, items]) => items.length > 0 && <section key={title} className="dv">
      <h2>{title}</h2>
      <div className="grid g2">{items.map((w) => <Card key={w.id} w={w} send={send} />)}</div>
    </section>)}
  </div>);
}
