"use client";
import { useState } from "react";
import { api } from "../../../lib/api";
import { shrink } from "../../../lib/image";

type Props = { path: string; url?: string | null; name: string; width: number; height: number; onDone: () => unknown };

/** Add, change or remove an agency logo or a campaign cover. */
export function ImageField({ path, url, name, width, height, onDone }: Props) {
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
    const image = await shrink(file, width, height).catch(() => { throw new Error("That file could not be read as a photo."); });
    const link = await api<{ url: string }>("agency", `${path}/upload`, "POST", { size: image.size });
    const sent = await fetch(link.url, { method: "PUT", headers: { "content-type": "image/jpeg" }, body: image }).catch(() => null);
    if (!sent?.ok) throw new Error("The upload failed. Try again.");
    await api("agency", path, "PUT");
    return "Saved.";
  });
  return (
    <div className="col">
      {url && <img src={url} alt={`Current ${name}`} style={{ width: "100%", maxWidth: width > height ? 320 : 96, aspectRatio: `${width} / ${height}`, objectFit: "cover", borderRadius: 12 }} />}
      <label>{url ? "Change" : "Add"} {name}<input className="input" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} /></label>
      {url && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void run(async () => { await api("agency", path, "DELETE"); return "Removed."; })}>Remove {name}</button>}
      {(busy || note) && <p role="status" className="small">{busy ? "Working" : note}</p>}
    </div>
  );
}
