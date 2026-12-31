"use client";
import { useState } from "react";
import { api } from "../../../../lib/api";

/** What creators read about the agency on its campaign pages. */
export function ProfileForm({ agencyId, about, website, category = "", panLast4 = "", approvalStatus, rejectionReason }: { agencyId: string; about: string; website: string; category?: string; panLast4?: string | null; approvalStatus?: string; rejectionReason?: string | null }) {
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setBusy(true);
    setResult(undefined);
    api("agency", `/agencies/${agencyId}/profile`, "PUT", { about: String(f.get("about") ?? ""), website: String(f.get("website") ?? "").trim(), category: String(f.get("category") ?? "").trim(), panLast4: String(f.get("panLast4") ?? "").trim().toUpperCase() || null })
      .then(() => setResult({ ok: true, text: "Profile saved." }), (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.values(e.fields).join(". ") : e.message }))
      .finally(() => setBusy(false));
  }
  return (
    <form className="card col" onSubmit={save} onChange={() => setResult(undefined)}>
      <h2>Agency profile</h2>
      <label>About the agency (optional)<textarea className="input" name="about" rows={3} maxLength={500} defaultValue={about} /></label>
      <label>Website (optional, starting with https://)<input className="input" name="website" type="url" maxLength={300} placeholder="https://" defaultValue={website} /></label>
      <label>Business category<input className="input" name="category" maxLength={80} defaultValue={category} /></label>
      <label>PAN last 4 characters only<input className="input" name="panLast4" maxLength={4} autoComplete="off" defaultValue={panLast4 ?? ""} /></label>
      <p className="muted small">Never enter the full PAN. Approval: {approvalStatus ?? "pending"}.{rejectionReason ? ` Reason: ${rejectionReason}` : ""} Creators see About and Website on your campaign pages, never the PAN.</p>
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : "Save agency profile"}</button>
      {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "done" : "msg err"}>{result.text}</p>}
    </form>
  );
}
