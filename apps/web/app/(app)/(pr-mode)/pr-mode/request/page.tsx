"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../../lib/api";
import { Pending, useGuest } from "../../../load";
import { refreshPrStatus, usePrMode } from "../../../../../features/pr-role/api";

/** Request the PR role. Reachable before approval — no separate PR login, ever. */
export default function RequestPrRole() {
  const guest = useGuest();
  const { status } = usePrMode(guest === false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [sent, setSent] = useState(false);
  if (guest === undefined || (guest === false && !status)) return <Pending retry={() => location.reload()} />;
  if (guest) return <Pending error="Log in first." retry={() => location.reload()} />;
  if (status!.status === "approved") return (
    <section className="card col gate">
      <h1>You are an approved PR</h1>
      <p>Use the Creator | PR toggle in the header to switch hats. PR campaigns are Circle only — not on Discover.</p>
      <Link className="btn btn-primary" href="/pr-mode/shortlists">Open PR mode</Link>
    </section>
  );
  if (status!.status === "pending" || sent) return (
    <section className="card col gate">
      <h1>PR role pending approval</h1>
      <p role="status">Fusio is reviewing your request. Once approved, the Creator | PR toggle appears in your header — same login, no separate PR account.</p>
      <Link className="btn btn-primary" href="/home">Back to Creator mode</Link>
    </section>
  );
  return (
    <div className="prr">
      <div className="prr-head">
        <div>
          <h1>Request PR role</h1>
          <p>PR is an extra hat for approved creators: build shortlists for brands and agencies, post Circle-only campaigns, and earn commission.</p>
        </div>
      </div>
      {status!.status === "rejected" && <p className="prr-note"><b>Last request not approved</b>{status!.reason ?? "Add more detail about the agencies you have worked with, then request again."}</p>}
      <form className="card col prr-form" onSubmit={(e) => {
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
        {failed && <p role="alert" className="msg err">{failed}</p>}
        <label>Why do you want the PR role?<textarea className="input" name="justification" required maxLength={1000} rows={4} placeholder="The brands, creators and campaigns you already connect" /></label>
        <label>Agencies you have worked with<textarea className="input" name="agenciesWorked" required maxLength={1000} rows={3} placeholder="Agency names and what you did with them" /></label>
        <label>WhatsApp number<input className="input" name="whatsapp" required inputMode="tel" autoComplete="tel" placeholder="+91 …" /><small>Fusio may message you here about your request.</small></label>
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Sending" : "Send request"}</button>
      </form>
    </div>
  );
}
