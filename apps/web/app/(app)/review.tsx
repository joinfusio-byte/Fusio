"use client";
import { useState } from "react";
import { StarRating } from "@fusio/ui";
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
      {review.receivedRating ? <p className="break-all">Their review of you: {review.receivedRating} out of 5{review.receivedComment ? `. ${review.receivedComment}` : ""}</p> : <p className="muted small">Their review of you is not in yet, or was removed.</p>}
      {review.receivedRating ? (sent ? <p role="status" className="muted small">Report sent.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={report}>Report review</button>) : null}
      {failed && <p role="alert" className="err">{failed}</p>}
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
      <StarRating label={`Rate ${about}`} name="rating" />
      <label className="field"><span className="label">Comment (optional)</span><textarea className="input" name="comment" rows={2} maxLength={500} /></label>
      <p className="muted small">A review cannot be changed. You see theirs after sending yours.</p>
      {failed && <p role="alert" className="err">{failed}</p>}
      <button type="submit" className="btn btn-secondary" disabled={busy} aria-busy={busy}>{busy ? "Sending" : "Send review"}</button>
    </form>
  );
}
