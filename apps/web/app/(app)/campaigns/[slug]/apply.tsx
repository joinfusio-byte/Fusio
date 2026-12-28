"use client";
import { useState } from "react";
import { api } from "../../../../lib/api";

export function Apply({ campaignId, onSent }: { campaignId: string; onSent: () => void }) {
  const [quote, setQuote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="card col" onSubmit={(e) => {
      e.preventDefault();
      setBusy(true); setError("");
      api("creator", `/campaigns/${campaignId}/applications`, "POST", { quotePaise: Math.round(Number(quote) * 100) })
        .then(onSent, (x: Error) => setError(x.message)).finally(() => setBusy(false));
    }}>
      <h2>Apply</h2>
      <label>Your quote (₹)<input className="input" type="number" min="1" max="10000000" required value={quote} onChange={(e) => setQuote(e.target.value)} /></label>
      <p className="muted">Phone and WhatsApp are shared only if you are selected.</p>
      {error && <p role="alert" className="msg err">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>Submit application</button>
    </form>
  );
}
