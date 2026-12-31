"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { consentLabel, loadConsents } from "../../../../features/pr-role/api";
import "../../../../features/pr-role/pr-role.css";

/** Creator consent inbox: payment details are shared only after the creator approves. */
export default function Consents() {
  const { data, error, reload } = useLoad(loadConsents);
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState("");
  const [details, setDetails] = useState<Record<string,string>>({});
  const decide = (rowId: string, decision: "approved" | "declined") => {
    setBusy(rowId); setFailed("");
    api("creator", `/pr-role/consents/${rowId}/decide`, "POST", { decision, ...(decision === "approved" ? { paymentDetails: details[rowId] ?? "" } : {}) })
      .then(reload, (e: Error) => setFailed(e.message)).finally(() => setBusy(""));
  };
  return (
    <div className="prr">
      <div className="prr-head">
        <div>
          <h1>PR consent requests</h1>
          <p>A PR added you to a shortlist. Your payment details stay hidden from the brand or agency until you approve sharing them.</p>
        </div>
        <Link className="btn btn-outline" href="/my-campaigns">Open My campaigns</Link>
      </div>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!data ? <Pending noTitle error={error} retry={reload} /> : <>
        {!data.length && <EmptyState title="No consent requests"><p>When a PR adds you to a shortlist, the request will wait here. Nothing is shared without your approval.</p></EmptyState>}
        <ul className="prr-rows">
          {data.map((c) => (
            <li key={c.rowId} className="prr-row">
              <div className="prr-row-head">
                <b>{c.shortlistTitle ?? "PR shortlist"}</b>
                <span className={`prr-pill${c.consent === "approved" ? " sage" : c.consent === "declined" ? " blush" : ""}`}>{consentLabel(c.consent)}</span>
              </div>
              <span className="prr-meta">{[c.prName && `PR: ${c.prName}`, c.agencyName && `For: ${c.agencyName}`, c.quotePaise != null && `Your quote ${inr(c.quotePaise)}`].filter(Boolean).join(" · ")}</span>
              {c.paymentDetails
                ? <span>Payment details on file: {c.paymentDetails}<span className="prr-hidden"> — shared only if you approve.</span></span>
                : <span className="prr-hidden">Payment details hidden until you approve sharing them.</span>}
              {(c.consent === "pending" || !c.consent) && (<>
                <label>Your UPI / bank details<textarea className="input" rows={3} maxLength={500} value={details[c.rowId] ?? ""} onChange={(e) => setDetails({ ...details, [c.rowId]: e.target.value })} placeholder="Shared only if you approve" /></label>
                <div className="prr-actions">
                  <button type="button" className="btn btn-primary" disabled={busy === c.rowId} onClick={() => decide(c.rowId, "approved")}>Approve sharing</button>
                  <button type="button" className="btn btn-outline" disabled={busy === c.rowId} onClick={() => decide(c.rowId, "declined")}>Decline sharing</button>
                </div></>
              )}
            </li>
          ))}
        </ul>
      </>}
    </div>
  );
}
