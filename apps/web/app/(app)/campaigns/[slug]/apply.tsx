"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../lib/api";

export function Apply({ campaignId, onSent, rights, payDays, barterOnly }: { barterOnly?: boolean; campaignId: string; onSent: () => void; rights?: string; payDays?: number | null }) {
  const [days, setDays] = useState("");
  const [accepted, setAccepted] = useState(false);
  const hasTerms = !!rights || payDays != null;
  const [quote, setQuote] = useState("");
  const [availableOn, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [needsProfile, setNeedsProfile] = useState(false);
  return (
    <form className="card col" onSubmit={(e) => {
      e.preventDefault();
      setBusy(true); setError("");
      api("creator", `/campaigns/${campaignId}/applications`, "POST", { quotePaise: barterOnly ? 0 : Math.round(Number(quote) * 100), availableOn: availableOn || undefined, message: message || undefined, deliveryDays: days ? Number(days) : undefined, acceptedTerms: hasTerms ? accepted : undefined })
        .then(onSent, (x: Error & { code?: string }) => { setError(x.message); setNeedsProfile(x.code === "PROFILE_REQUIRED"); }).finally(() => setBusy(false));
    }}>
      <h2>Apply</h2>
      {barterOnly ? <p>This is a barter campaign. No cash is paid, so there is no quote to give.</p>
        : <label>Your quote (₹)<input className="input" type="number" min="1" max="10000000" required value={quote} onChange={(e) => setQuote(e.target.value)} /></label>}
      <label>Available date (optional)<input className="input" type="date" min={new Date().toLocaleDateString("en-CA")} value={availableOn} onChange={(e) => setDate(e.target.value)} /></label>
      <label>Message (optional)<textarea className="input" maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
      <label>Days you need to deliver (optional)<input className="input" type="number" min="1" max="90" value={days} onChange={(e) => setDays(e.target.value)} /></label>
      {hasTerms && <>
        {rights && <p style={{ overflowWrap: "anywhere" }}>Usage rights: {rights}</p>}
        {payDays != null && <p>Payment within {payDays} days of approval.</p>}
        <label className="row" style={{ minHeight: 44 }}><input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />I accept these terms</label>
      </>}
      <p className="muted">Phone and WhatsApp are shared only if you are selected.</p>
      {error && <p role="alert" className="msg err">{error}</p>}
      {needsProfile && <Link className="btn btn-outline" href="/onboarding">Set up profile</Link>}
      <button className="btn btn-primary" disabled={busy}>Submit application</button>
    </form>
  );
}
