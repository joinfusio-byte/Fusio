"use client";
import { useEffect, useState } from "react";
import { api, useLoad, type Me } from "../../../lib/api";
import { shrink } from "../../../lib/image";

const load = () => api<Me>("creator", "/me");

/** The round photo at the top of the profile. The camera button changes it. */
export function PhotoAvatar({ name }: { name: string }) {
  const { data, reload } = useLoad(load);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // The first save creates the profile, which is what makes this section appear.
  useEffect(() => {
    const refresh = () => void reload();
    window.addEventListener("profile-saved", refresh);
    return () => window.removeEventListener("profile-saved", refresh);
  }, [reload]);
  const canEdit = !!data?.photos && !!data.creatorProfile;
  const photoUrl = data?.creatorProfile?.photoUrl;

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
    const photo = await shrink(file, 512, 512).catch(() => { throw new Error("That file could not be read as a photo."); });
    const { url } = await api<{ url: string }>("creator", "/me/photo/upload", "POST", { size: photo.size });
    const sent = await fetch(url, { method: "PUT", headers: { "content-type": "image/jpeg" }, body: photo }).catch(() => null);
    if (!sent?.ok) throw new Error("The upload failed. Try again.");
    await api("creator", "/me/photo", "PUT");
    return "Photo saved.";
  });
  return (
    <div className="p7-photo">
      <div className="p7-avatar">
        {photoUrl ? <img src={photoUrl} alt="Your profile photo" /> : <span aria-hidden>{name[0]?.toUpperCase() ?? "?"}</span>}
        {canEdit && <label className="p7-camera" title={photoUrl ? "Change photo" : "Add a photo"}>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
          <input type="file" className="sr-only" aria-label={photoUrl ? "Change photo" : "Add a photo"} accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} />
        </label>}
      </div>
      {canEdit && photoUrl && <button type="button" className="p7-link" disabled={busy} onClick={() => void run(async () => { await api("creator", "/me/photo", "DELETE"); return "Photo removed."; })}>Remove photo</button>}
      {(busy || note) && <p role="status" className="small">{busy ? "Working" : note}</p>}
    </div>
  );
}
