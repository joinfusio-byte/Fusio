"use client";
import { useState } from "react";

// Demo memory only: cleared on reload.
export const saved = new Set<string>();

export function SaveButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(saved.has(slug));
  return <button type="button" className="btn btn-outline" aria-pressed={on} onClick={() => { if (on) saved.delete(slug); else saved.add(slug); setOn(!on); }}>{on ? "Saved" : "Save"}</button>;
}
