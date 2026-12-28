"use client";
import { useState } from "react";
import { api } from "../../../../lib/api";

export function ReportAgency({ agencyId }: { agencyId: string }) {
  const [state, setState] = useState<"ready" | "busy" | "sent">("ready");
  const [failed, setFailed] = useState("");
  const send = () => {
    setState("busy");
    setFailed("");
    api("creator", `/agencies/${agencyId}/report`, "POST", { reason: "Reported from a campaign page" })
      .then(() => setState("sent"), (e: Error) => { setState("ready"); setFailed(e.message); });
  };
  if (state === "sent") return <p role="status" className="muted small">Report sent.</p>;
  return (<>
    <button type="button" className="btn btn-ghost btn-sm" disabled={state === "busy"} onClick={send}>Report agency profile</button>
    {failed && <p role="alert" className="msg err">{failed}</p>}
  </>);
}
