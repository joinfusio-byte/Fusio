"use client";
import { useState } from "react";
import { ConfirmDialog } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";

type Me = { agencies: { agencyId: string; name: string; role: string }[] };
const load = () => api<Me>("agency", "/me");

export function AccountData() {
  const { data, reload } = useLoad(load);
  const [note, setNote] = useState("");
  async function download() {
    setNote("");
    try {
      const copy = await api<object>("creator", "/me/export");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" }));
      link.download = "fusio-data.json";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      setNote((error as Error).message);
    }
  }
  const close = (agencyId: string) => api("agency", `/agencies/${agencyId}`, "DELETE").then(() => { setNote("Agency closed."); return reload(); }, (e: Error) => setNote(e.message));
  return (
    <div className="card col pf-data">
      <h2>Your data</h2>
      <p>A copy of what Fusio holds about you, as a JSON file.</p>
      <button type="button" className="btn btn-outline" onClick={() => void download()}>Download my data</button>
      {data?.agencies.filter((a) => a.role === "owner").map((a) => (
        <div className="danger-zone" key={a.agencyId}><ConfirmDialog trigger={`Close agency ${a.name}`} title={`Close ${a.name}?`} onConfirm={() => void close(a.agencyId)}>This cannot be undone. Live campaigns close, unfinished applications are rejected or cancelled, and all members lose access.</ConfirmDialog></div>
      ))}
      {note && <p role="status" className="small">{note}</p>}
    </div>
  );
}
