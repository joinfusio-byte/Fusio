"use client";
import { useState } from "react";
import { FileButton } from "@fusio/ui";
import { api } from "../../../../lib/api";

const TYPES = ["application/pdf", "image/jpeg", "image/png"];

/** Private business proof. Only a Fusio admin can view it; creators and the public never see it. */
export function ProofField({ agencyId, uploaded, onDone }: { agencyId: string; uploaded?: boolean; onDone: () => unknown }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(work: () => Promise<string>) {
    setBusy(true);
    setNote("");
    try {
      setNote(await work());
      await onDone();
    } catch (error) {
      setNote((error as Error).message);
    }
    setBusy(false);
  }
  const upload = (file: File) => run(async () => {
    if (!TYPES.includes(file.type)) throw new Error("Upload a PDF, JPG or PNG proof file.");
    if (file.size > 5_000_000) throw new Error("Proof must be 5 MB or smaller.");
    const link = await api<{ url: string }>("agency", `/agencies/${agencyId}/proof/upload`, "POST", { size: file.size, contentType: file.type });
    const sent = await fetch(link.url, { method: "PUT", headers: { "content-type": file.type }, body: file }).catch(() => null);
    if (!sent?.ok) throw new Error("The upload failed. Try again.");
    await api("agency", `/agencies/${agencyId}/proof`, "PUT", { contentType: file.type });
    return "Proof uploaded. Only a Fusio admin can view it.";
  });
  return (
    <div className="col">
      <p className="muted small">{uploaded ? "Proof uploaded. Only a Fusio admin can view it — never creators or the public." : "No proof uploaded yet. Upload a GST certificate, registration or similar business proof (PDF, JPG or PNG, up to 5 MB). Only a Fusio admin can view it."}</p>
      <FileButton label={`${uploaded ? "Replace" : "Upload"} business proof`} accept="application/pdf,image/jpeg,image/png" disabled={busy} onFile={(file) => void upload(file)} />
      {uploaded && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void run(async () => { await api("agency", `/agencies/${agencyId}/proof`, "DELETE"); return "Proof removed."; })}>Remove proof</button>}
      {(busy || note) && <p role="status" className="small">{busy ? "Working" : note}</p>}
    </div>
  );
}
