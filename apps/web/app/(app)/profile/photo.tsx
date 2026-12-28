"use client";
import { useEffect, useState } from "react";
import { api, useLoad, type Me } from "../../../lib/api";

const load = () => api<Me>("creator", "/me");

/** Cuts the middle square and saves a small JPEG. Redrawing also drops the camera's location and other details. */
async function shrink(file: File) {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, 512, 512);
  context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 512, 512);
  return new Promise<Blob>((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error())), "image/jpeg", 0.85));
}

export function PhotoField() {
  const { data, reload } = useLoad(load);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // The first save creates the profile, which is what makes this section appear.
  useEffect(() => {
    const refresh = () => void reload();
    window.addEventListener("profile-saved", refresh);
    return () => window.removeEventListener("profile-saved", refresh);
  }, [reload]);
  if (!data?.photos || !data.creatorProfile) return null;
  const { photoUrl } = data.creatorProfile;

  async function run(work: () => Promise<string>) {
    setBusy(true);
    setNote("");
    try {
      setNote(await work());
      await reload();
    } catch (error) {
      setNote((error as Error).message);
    }
    setBusy(false);
  }
  const upload = (file: File) => run(async () => {
    const photo = await shrink(file).catch(() => { throw new Error("That file could not be read as a photo."); });
    const { url } = await api<{ url: string }>("creator", "/me/photo/upload", "POST", { size: photo.size });
    const sent = await fetch(url, { method: "PUT", headers: { "content-type": "image/jpeg" }, body: photo }).catch(() => null);
    if (!sent?.ok) throw new Error("The upload failed. Try again.");
    await api("creator", "/me/photo", "PUT");
    return "Photo saved.";
  });
  return (
    <div className="card col">
      <h2>Your photo</h2>
      {photoUrl && <img className="avatar xl" src={photoUrl} alt="Your profile photo" style={{ objectFit: "cover" }} />}
      <p className="muted small">Shown to agencies when you apply.</p>
      <label>{photoUrl ? "Change photo" : "Add a photo"}<input className="input" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} /></label>
      {photoUrl && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void run(async () => { await api("creator", "/me/photo", "DELETE"); return "Photo removed."; })}>Remove photo</button>}
      {(busy || note) && <p role="status" className="small">{busy ? "Working" : note}</p>}
    </div>
  );
}
