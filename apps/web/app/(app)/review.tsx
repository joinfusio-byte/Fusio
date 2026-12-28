"use client";
import { useState } from "react";
import { api } from "../../lib/api";

export type ReviewState = { reviewed?: boolean; receivedRating?: number | null; receivedComment?: string | null };

/** Shown on paid work: a form until this side has reviewed, then what the other side wrote. */
export function Review({ side, applicationId, about, review, onSaved }: { side: "creator" | "agency"; applicationId: string; about: string; review: ReviewState; onSaved: () => unknown }) {
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  function report() {
    setFailed("");
    api(side, `/applications/${applicationId}/review/report`, "POST", { reason: "Reported by the person reviewed" })
      .then(() => setSent(true), (e: Error) => setFailed(e.message));
  }
  if (review.reviewed) return (
    <div>
      <p className="muted">You reviewed {about}.</p>
      {review.receivedRating ? <p style={{ overflowWrap: "anywhere" }}>Their review of you: {review.receivedRating} out of 5{review.receivedComment ? `. ${review.receivedComment}` : ""}</p> : <p className="muted small">Their review of you is not in yet, or was removed.</p>}
      {review.receivedRating ? (sent ? <p role="status" className="muted small">Report sent.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={report}>Report review</button>) : null}
      {failed && <p role="alert" className="msg err">{failed}</p>}
    </div>
  );
  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setBusy(true);
    setFailed("");
    api(side, `/applications/${applicationId}/review`, "POST", { rating: Number(f.get("rating")), comment: String(f.get("comment") ?? "") })
      .then(() => onSaved(), (e: Error) => setFailed(e.message))
      .finally(() => setBusy(false));
  }
  return (
    <form className="col" onSubmit={save}>
      <label>Rate {about}<select className="input" name="rating" required defaultValue=""><option value="" disabled>Choose 1 to 5</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      <label>Comment (optional)<textarea className="input" name="comment" rows={2} maxLength={500} /></label>
      <p className="muted small">A review cannot be changed. You see theirs after sending yours.</p>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <button className="btn btn-outline" disabled={busy}>{busy ? "Sending" : "Send review"}</button>
    </form>
  );
}
