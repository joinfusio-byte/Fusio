"use client";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, apiAll, inr, quoteText, useLoad } from "../../../../lib/api";
import { payNote, postNote, workLabel, type Work } from "../../../../lib/work";
import { Pending } from "../../load";

const load = async () => {
  const me = await api<{ agencies: { agencyId: string }[] }>("agency", "/me");
  return apiAll<Work>("agency", `/agencies/${me.agencies[0]?.agencyId}/deliverables`);
};

function Card({ w, send }: { w: Work; send: (path: string, method: string, body?: unknown) => void }) {
  const [note, setNote] = useState("");
  const review = (verdict: string) => send(`/deliverables/${w.latest!.id}/review`, "PATCH", { verdict, note: note || undefined });
  return (
    <article className="card col">
      <h2>{w.creatorName}</h2>
      <p className="muted">{w.campaignTitle} · Quote {quoteText(w.quotePaise)}</p>
      <span className="badge b-applied">{workLabel(w)}</span>
      {postNote(w) && <p>{postNote(w)}</p>}
      {w.payBy && <p>{payNote(w.payBy)}</p>}
      {w.latest && <a href={w.latest.url} target="_blank" rel="noreferrer noopener" style={{ overflowWrap: "anywhere" }}>{w.latest.url}</a>}
      {w.latest?.liveUrl && <p>Live post: <a href={w.latest.liveUrl} target="_blank" rel="noreferrer noopener" style={{ overflowWrap: "anywhere" }}>{w.latest.liveUrl}</a></p>}
      {w.latest?.status === "submitted" && <>
        <label>What should change?<textarea className="input" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="row">
          <button className="btn btn-primary" onClick={() => review("approved")}>Approve</button>
          <button className="btn btn-outline" disabled={!note.trim()} onClick={() => review("changes_requested")}>Request changes</button>
        </div>
      </>}
      {w.status === "Approved" && w.quotePaise > 0 && <ConfirmDialog trigger="Mark as paid" title={`Mark ${inr(w.quotePaise)} as paid?`} onConfirm={() => send(`/applications/${w.id}/paid`, "POST")}>This only records that you paid {w.creatorName}. No money moves through Fusio.</ConfirmDialog>}
    </article>
  );
}

export default function AgencyDeliverables() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const send = (path: string, method: string, body?: unknown) => { setFailed(""); api("agency", path, method, body).then(reload, (x: Error) => setFailed(x.message)); };
  return (<>
    <h1>Deliverables</h1>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="No selected creators yet" />}
    <div className="grid g2">{data.items.map((w) => <Card key={w.id} w={w} send={send} />)}</div>
  </>);
}
