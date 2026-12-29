"use client";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, apiAll, quoteText, useLoad } from "../../../lib/api";
import { payNote, postNote, workLabel, type Work } from "../../../lib/work";
import { Pending } from "../load";

const load = () => apiAll<Work>("creator", "/me/deliverables");

export default function Deliverables() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return (<>
    <h1>Deliverables</h1>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="Nothing to deliver yet" />}
    {data.items.map((w) => (
      <article key={w.id} className="card col">
        <h2>{w.campaignTitle}</h2>
        <span className="badge b-applied">{workLabel(w)}</span>
        <p className="muted">Your quote: {quoteText(w.quotePaise)}</p>
        {postNote(w) && <p>{postNote(w)}</p>}
        {w.payBy && <p>{payNote(w.payBy)}</p>}
        {w.latest && <a href={w.latest.url} target="_blank" rel="noreferrer noopener" style={{ overflowWrap: "anywhere" }}>{w.latest.url}</a>}
        {w.latest?.status === "changes_requested" && <p><b>Agency note:</b> {w.latest.note}</p>}
        {(w.status === "Approved" || w.status === "Paid") && w.latest && (
          <form className="col" onSubmit={(e) => {
            e.preventDefault(); setFailed("");
            const url = new FormData(e.currentTarget).get("url");
            api("creator", `/applications/${w.id}/live`, "POST", { url }).then(reload, (x: Error) => setFailed(x.message));
          }}>
            {w.latest.liveUrl && <p>Live post: <a href={w.latest.liveUrl} target="_blank" rel="noreferrer noopener" style={{ overflowWrap: "anywhere" }}>{w.latest.liveUrl}</a></p>}
            <label>Link to the live post<input className="input" name="url" type="url" pattern="https://.*" placeholder="https://" maxLength={500} required /></label>
            <button className="btn btn-outline">{w.latest.liveUrl ? "Change live link" : "Save live link"}</button>
          </form>
        )}
        {(w.status === "Selected" || w.latest?.status === "changes_requested") && (
          <form className="col" onSubmit={(e) => {
            e.preventDefault(); setFailed("");
            const url = new FormData(e.currentTarget).get("url");
            api("creator", `/applications/${w.id}/deliverables`, "POST", { url }).then(reload, (x: Error) => setFailed(x.message));
          }}>
            <label>Content link<input className="input" name="url" type="url" pattern="https://.*" placeholder="https://" maxLength={500} required /></label>
            <button className="btn btn-primary">Submit link</button>
          </form>
        )}
      </article>
    ))}
  </>);
}
