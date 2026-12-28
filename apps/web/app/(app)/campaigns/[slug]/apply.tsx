"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../lib/api";

export function Apply({ campaignId, onSent }: { campaignId: string; onSent: () => void }) {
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
      api("creator", `/campaigns/${campaignId}/applications`, "POST", { quotePaise: Math.round(Number(quote) * 100), availableOn: availableOn || undefined, message: message || undefined })
        .then(onSent, (x: Error & { code?: string }) => { setError(x.message); setNeedsProfile(x.code === "PROFILE_REQUIRED"); }).finally(() => setBusy(false));
    }}>
      <h2>Apply</h2>
      <label>Your quote (₹)<input className="input" type="number" min="1" max="10000000" required value={quote} onChange={(e) => setQuote(e.target.value)} /></label>
      <label>Available date (optional)<input className="input" type="date" min={new Date().toLocaleDateString("en-CA")} value={availableOn} onChange={(e) => setDate(e.target.value)} /></label>
      <label>Message (optional)<textarea className="input" maxLength={500} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
      <p className="muted">Phone and WhatsApp are shared only if you are selected.</p>
      {error && <p role="alert" className="msg err">{error}</p>}
      {needsProfile && <Link className="btn btn-outline" href="/onboarding">Set up profile</Link>}
      <button className="btn btn-primary" disabled={busy}>Submit application</button>
    </form>
  );
}
