"use client";
import { useState } from "react";
import { api } from "../../../../../lib/api";

/** Reports an agency profile or a campaign cover. */
export function ReportButton({ path, label }: { path: string; label: string }) {
  const [state, setState] = useState<"ready" | "busy" | "sent">("ready");
  const [failed, setFailed] = useState("");
  const send = () => {
    setState("busy");
    setFailed("");
    api("creator", path, "POST", { reason: "Reported from a campaign page" })
      .then(() => setState("sent"), (e: Error) => { setState("ready"); setFailed(e.message); });
  };
  if (state === "sent") return <p role="status" className="muted small">Report sent.</p>;
  return (<>
    <button type="button" className="btn btn-ghost btn-sm" disabled={state === "busy"} onClick={send}>{label}</button>
    {failed && <p role="alert" className="msg err">{failed}</p>}
  </>);
}
