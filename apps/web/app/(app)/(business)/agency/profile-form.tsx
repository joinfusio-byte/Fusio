"use client";
import { useState } from "react";
import { Alert, Textarea } from "@fusio/ui";
import { api } from "../../../../lib/api";

/** What creators read about the agency on its campaign pages. */
export function ProfileForm({ brand, agencyId, about, website, category = "", panLast4 = "", approvalStatus, rejectionReason }: { brand?: boolean; agencyId: string; about: string; website: string; category?: string; panLast4?: string | null; approvalStatus?: string; rejectionReason?: string | null }) {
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
    <form className="card" onSubmit={save} onChange={() => setResult(undefined)}>
      <h2>{brand ? "Brand profile" : "Agency profile"}</h2>
      <Textarea label={brand ? "About the brand (optional)" : "About the agency (optional)"} name="about" rows={3} defaultValue={about} />
      <label className="field"><span className="label">Website (optional, starting with https://)</span><input className="input" name="website" type="url" inputMode="url" maxLength={300} placeholder="https://" defaultValue={website} /></label>
      <label className="field"><span className="label">Business category</span><input className="input" name="category" maxLength={80} defaultValue={category} /></label>
      <label className="field"><span className="label">PAN last 4 characters only</span><input className="input" name="panLast4" maxLength={4} autoComplete="off" defaultValue={panLast4 ?? ""} /></label>
      <p className="muted small">Never enter the full PAN. Approval: {approvalStatus ?? "pending"}.{rejectionReason ? ` Reason: ${rejectionReason}` : ""} Creators see About and Website on your campaign pages, never the PAN.</p>
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : "Save profile"}</button>
      {result && <Alert tone={result.ok ? "success" : "danger"} title={result.text} />}
    </form>
  );
}
