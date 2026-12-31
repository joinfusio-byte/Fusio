"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, EmptyState, Select } from "@fusio/ui";
import { api, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";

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
  if (!data) return <><h1>Team</h1><Pending noTitle error={error} retry={reload} /></>;
  const { agency, members } = data;
  if (!agency) return <EmptyState title="You are not in an agency"><p>Set up your business, or open an invite link from your team.</p><Link className="btn btn-primary" href="/agency/new">Set up your business</Link></EmptyState>;
  const fail = (e: Error) => setFailed(e.message);
  // The token goes after # so it is not sent to the server or written to its logs.
  const invite = () => { setFailed(""); api<{ token: string }>("agency", `/agencies/${agency.agencyId}/invites`, "POST", { role }).then((r) => setLink(`${location.origin}/join#${r.token}`), fail); };
  const remove = (userId: string) => { setFailed(""); api("agency", `/agencies/${agency.agencyId}/members/${userId}`, "DELETE").then(reload, fail); };
  const canInvite = agency.role === "owner" || agency.role === "admin";
  return (<div className="tm">
    <header className="bz-hero"><h1>Team</h1><p>{members.length} {members.length === 1 ? "person" : "people"}</p></header>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    <div className={canInvite ? "tm-layout" : "tm"}>
      <section aria-label="Members">
        <table className="fl-table">
          <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Actions</th></tr></thead>
          <tbody>{members.map((m) => (
            <tr key={m.userId}>
              <th scope="row">{m.name}</th>
              <td>{m.role}</td>
              <td>{m.removable && <ConfirmDialog trigger="Remove" title={`Remove ${m.name}?`} onConfirm={() => remove(m.userId)}>They lose access to this agency.</ConfirmDialog>}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
      {canInvite && (
        <section className="card col" aria-label="Invite someone">
          <h2>Invite someone</h2>
          <Select label="Role" value={role} onChange={(v) => { setRole(v); setLink(""); }} options={[...(agency.role === "owner" ? ["admin"] : []), "member", "viewer"]} />
          <button type="button" className="btn btn-primary" onClick={invite}>Create invite link</button>
          {link && <><label>Send this link. It works once, for 7 days.<input className="input" readOnly value={link} onFocus={(e) => e.target.select()} /></label><button type="button" className="btn btn-outline" onClick={() => void navigator.clipboard.writeText(link)}>Copy invite link</button></>}
        </section>
      )}
    </div>
  </div>);
}
