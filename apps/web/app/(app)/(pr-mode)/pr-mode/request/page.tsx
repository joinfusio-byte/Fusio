"use client";
import Link from "next/link";
import { useState } from "react";
import { Alert, PageHeader, Textarea } from "@fusio/ui";
import { api } from "../../../../../lib/api";
import { Pending, useGuest } from "../../../load";
import { refreshPrStatus, usePrMode } from "../../../../../features/pr-role/api";
import { BizPending } from "../../../../../features/business/ui";

/** Request the PR role. Reachable before approval - no separate PR login, ever. */
export default function RequestPrRole() {
  const guest = useGuest();
  const { status } = usePrMode(guest === false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [sent, setSent] = useState(false);
  if (guest === undefined || (guest === false && !status)) return <BizPending retry={() => location.reload()} stats={false} side={false} />;
  if (guest) return <div className="page"><Pending error="Log in first." retry={() => location.reload()} /></div>;
  if (status!.status === "approved") return (
    <div className="page page-narrow">
      <PageHeader title="You are an approved PR" />
      <section className="card">
        <p>Use the Creator | PR toggle in the header to switch hats. PR campaigns are Circle only - not on Discover.</p>
        <Link className="btn btn-primary" href="/pr-mode/shortlists">Open PR mode</Link>
      </section>
    </div>
  );
  if (status!.status === "pending" || sent) return (
    <div className="page page-narrow">
      <PageHeader title="PR role pending approval" />
      <section className="card">
        <p role="status">Fusio is reviewing your request. Once approved, the Creator | PR toggle appears in your header - same login, no separate PR account.</p>
        <Link className="btn btn-primary" href="/home">Back to Creator mode</Link>
      </section>
    </div>
  );
  return (
    <div className="page page-narrow">
      <PageHeader title="Request PR role" sub="PR is an extra hat for approved creators: build shortlists for brands and agencies, post Circle-only campaigns, and earn commission." />
      {status!.status === "rejected" && <Alert tone="warning" title="Last request not approved">{status!.reason ?? "Add more detail about the agencies you have worked with, then request again."}</Alert>}
      <form className="card" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (n: string) => String(f.get(n) ?? "").trim();
        setBusy(true); setFailed("");
        api("creator", "/pr-role/request", "POST", {
          justification: text("justification"),
          agenciesWorked: text("agenciesWorked"),
          whatsapp: text("whatsapp"),
        }).then(() => refreshPrStatus()).then(() => setSent(true),
          (x: Error) => { setFailed(x.message); setBusy(false); });
      }}>
        {failed && <Alert tone="danger" title={failed} />}
        <Textarea label="Why do you want the PR role?" name="justification" required maxLength={1000} rows={4} placeholder="The brands, creators and campaigns you already connect" />
        <Textarea label="Agencies you have worked with" name="agenciesWorked" required maxLength={1000} rows={3} placeholder="Agency names and what you did with them" />
        <label className="field"><span className="label">WhatsApp number</span><input className="input" name="whatsapp" required inputMode="tel" autoComplete="tel" placeholder="+91 " /><span className="hint">Fusio may message you here about your request.</span></label>
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Sending" : "Send request"}</button>
      </form>
    </div>
  );
}
