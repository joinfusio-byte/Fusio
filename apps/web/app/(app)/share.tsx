"use client";
import { useState } from "react";
import { campaigns as samples } from "../data";

/** Opens the share menu on touch screens, which includes WhatsApp, and copies the link elsewhere. */
export function ShareButton({ id, title }: { id: string; title: string }) {
  const [note, setNote] = useState("");
  const share = async () => {
    setNote("");
    // A campaign named like a sample one has a word address instead of its id.
    const url = `${location.origin}/campaigns/${samples.find((s) => s.title === title)?.slug ?? id}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: `${title} - Fusio`, url });
      await navigator.clipboard.writeText(url);
      setNote("Link copied.");
    } catch (e) {
      // Closing the share menu is not a failure.
      if ((e as Error).name !== "AbortError") setNote(`Copy this link: ${url}`);
    }
  };
  return (<>
    <button type="button" className="btn btn-outline" onClick={() => void share()}>Share</button>
    {note && <p role="status" className="muted small" style={{ overflowWrap: "anywhere" }}>{note}</p>}
  </>);
}
