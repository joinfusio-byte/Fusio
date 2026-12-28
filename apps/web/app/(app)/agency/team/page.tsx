"use client";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";

type Member = { userId: string; name: string; role: string; removable: boolean };
const load = async () => {
  const agency = (await api<{ agencies: { agencyId: string; role: string }[] }>("agency", "/me")).agencies[0];
  const members = agency ? (await api<{ items: Member[] }>("agency", `/agencies/${agency.agencyId}/team`)).items : [];
  return { agency, members };
};

export default function Team() {
  const { data, error, reload } = useLoad(load);
  const [role, setRole] = useState("member");
  const [link, setLink] = useState("");
  const [failed, setFailed] = useState("");
  if (!data) return <><h1>Team</h1><Pending error={error} retry={reload} /></>;
  const { agency, members } = data;
  if (!agency) return <EmptyState title="You are not in an agency" />;
  const fail = (e: Error) => setFailed(e.message);
  // The token goes after # so it is not sent to the server or written to its logs.
  const invite = () => { setFailed(""); api<{ token: string }>("agency", `/agencies/${agency.agencyId}/invites`, "POST", { role }).then((r) => setLink(`${location.origin}/join#${r.token}`), fail); };
  const remove = (userId: string) => { setFailed(""); api("agency", `/agencies/${agency.agencyId}/members/${userId}`, "DELETE").then(reload, fail); };
  return (<>
    <h1>Team</h1>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {members.map((m) => (
      <article key={m.userId} className="card col">
        <h3>{m.name}</h3><p className="muted">{m.role}</p>
        {m.removable && <ConfirmDialog trigger="Remove" title={`Remove ${m.name}?`} onConfirm={() => remove(m.userId)}>They lose access to this agency.</ConfirmDialog>}
      </article>
    ))}
    {(agency.role === "owner" || agency.role === "admin") && (
      <div className="card col">
        <h2>Invite someone</h2>
        <label>Role<select className="input" value={role} onChange={(e) => { setRole(e.target.value); setLink(""); }}>{agency.role === "owner" && <option value="admin">admin</option>}<option value="member">member</option><option value="viewer">viewer</option></select></label>
        <button type="button" className="btn btn-primary" onClick={invite}>Create invite link</button>
        {link && <label>Send this link. It works once, for 7 days.<input className="input" readOnly value={link} onFocus={(e) => e.target.select()} /></label>}
      </div>
    )}
  </>);
}
