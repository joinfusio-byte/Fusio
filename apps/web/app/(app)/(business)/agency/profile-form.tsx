"use client";
import { useState } from "react";
import { api } from "../../../../lib/api";

/** What creators read about the agency on its campaign pages. */
export function ProfileForm({ agencyId, about, website }: { agencyId: string; about: string; website: string }) {
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    setBusy(true);
    setResult(undefined);
    api("agency", `/agencies/${agencyId}/profile`, "PUT", { about: String(f.get("about") ?? ""), website: String(f.get("website") ?? "").trim() })
      .then(() => setResult({ ok: true, text: "Profile saved." }), (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.values(e.fields).join(". ") : e.message }))
      .finally(() => setBusy(false));
  }
  return (
    <form className="card col" onSubmit={save} onChange={() => setResult(undefined)}>
      <h2>Agency profile</h2>
      <label>About the agency (optional)<textarea className="input" name="about" rows={3} maxLength={500} defaultValue={about} /></label>
      <label>Website (optional, starting with https://)<input className="input" name="website" type="url" maxLength={300} placeholder="https://" defaultValue={website} /></label>
      <p className="muted small">Creators see this on your campaign pages.</p>
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : "Save agency profile"}</button>
      {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "done" : "msg err"}>{result.text}</p>}
    </form>
  );
}
