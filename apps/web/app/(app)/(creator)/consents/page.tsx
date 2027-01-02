"use client";
import Link from "next/link";
import { useState } from "react";
import { Alert, Badge, DummyBadge, EmptyState, PageHeader, Section, Textarea, type BadgeTone } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../lib/api";
import { isDummy } from "../../../../lib/dummy";
import { Pending } from "../../load";
import { consentLabel, loadConsents, type Consent } from "../../../../features/pr-role/api";

const waiting = (c: Consent) => c.consent === "pending" || !c.consent;
const tone = (c: Consent): BadgeTone => c.consent === "approved" ? "success" : c.consent === "declined" || c.consent === "rejected" ? "danger" : "info";
const detailsNote = (c: Consent) => c.consent === "approved" ? "You approved sharing these." : waiting(c) ? "Shared only if you approve." : "These are not shared.";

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
  if (!data) return <Pending error={error} retry={reload} />;
  const open = data.filter(waiting);
  const answered = data.filter((c) => !waiting(c));

  // `first` gives the screen its one primary button.
  const card = (c: Consent, first: boolean) => (
    <article key={c.rowId} className="card">
      <div className="row between">
        <h3>{c.shortlistTitle ?? "PR shortlist"}</h3>
        <div className="row">{isDummy(c.rowId) && <DummyBadge />}<Badge tone={tone(c)}>{consentLabel(c.consent)}</Badge></div>
      </div>
      <p className="muted small">{[c.prName && `PR: ${c.prName}`, c.agencyName && `For: ${c.agencyName}`, c.quotePaise != null && `Your quote ${inr(c.quotePaise)}`].filter(Boolean).join(" · ")}</p>
      {c.paymentDetails
        ? <p>Payment details on file: {c.paymentDetails}<br /><span className="muted small">{detailsNote(c)}</span></p>
        : <p className="muted small">{waiting(c) ? "Payment details hidden until you approve sharing them." : "No payment details on file."}</p>}
      {waiting(c) && <>
        <Textarea label="Your UPI / bank details" rows={3} value={details[c.rowId] ?? ""} onChange={(e) => setDetails({ ...details, [c.rowId]: e.target.value })} hint="Shared only if you approve. Up to 500 characters." />
        <div className="row">
          <button type="button" className={`btn ${first ? "btn-primary" : "btn-soft"}`} disabled={busy === c.rowId} aria-busy={busy === c.rowId} onClick={() => decide(c.rowId, "approved")}>Approve sharing</button>
          <button type="button" className="btn btn-secondary" disabled={busy === c.rowId} onClick={() => decide(c.rowId, "declined")}>Decline sharing</button>
        </div>
      </>}
    </article>
  );

  return (
    <div className="page page-narrow">
      <PageHeader title="PR consent requests" sub="A PR added you to a shortlist. Your payment details stay hidden from the brand or agency until you approve sharing them." />
      {failed && <Alert tone="danger" title={failed} />}
      {!data.length && <EmptyState title="No consent requests" action={<Link className="btn btn-secondary" href="/my-campaigns">Open My campaigns</Link>}>When a PR adds you to a shortlist, the request will wait here. Nothing is shared without your approval.</EmptyState>}
      {open.length > 0 && <Section id="waiting" title="Waiting for you">{open.map((c, i) => card(c, i === 0))}</Section>}
      {answered.length > 0 && <Section id="answered" title="Answered">{answered.map((c) => card(c, false))}</Section>}
    </div>
  );
}
