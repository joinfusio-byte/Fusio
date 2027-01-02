"use client";
import { useState } from "react";
import { Alert, Avatar, ButtonLink, EmptyState, PageHeader, Select } from "@fusio/ui";
import { api, useLoad } from "../../../../../lib/api";
import { BizPending, Confirm } from "../../../../../features/business/ui";

type Member = { userId: string; name: string; role: string; removable: boolean };
const load = async () => {
  const agency = (await api<{ agencies: { agencyId: string; role: string }[] }>("agency", "/me")).agencies[0];
  const members = agency ? (await api<{ items: Member[] }>("agency", `/agencies/${agency.agencyId}/team`)).items : [];
  return { agency, members };
};
const roleName = (role: string) => role.charAt(0).toUpperCase() + role.slice(1);

export default function Team() {
  const { data, error, reload } = useLoad(load);
  const [role, setRole] = useState("member");
  const [link, setLink] = useState("");
  const [failed, setFailed] = useState("");
  if (!data) return <BizPending error={error} retry={reload} title="Team" stats={false} />;
  const { agency, members } = data;
  if (!agency) return <div className="page biz"><PageHeader title="Team" /><EmptyState title="You are not in an agency" action={<ButtonLink href="/agency/new">Set up your business</ButtonLink>}>Set up your business, or open an invite link from your team.</EmptyState></div>;
  const fail = (e: Error) => setFailed(e.message);
  // The token goes after # so it is not sent to the server or written to its logs.
  const invite = () => { setFailed(""); api<{ token: string }>("agency", `/agencies/${agency.agencyId}/invites`, "POST", { role }).then((r) => setLink(`${location.origin}/join#${r.token}`), fail); };
  const remove = (userId: string) => { setFailed(""); api("agency", `/agencies/${agency.agencyId}/members/${userId}`, "DELETE").then(reload, fail); };
  const canInvite = agency.role === "owner" || agency.role === "admin";
  return (<div className="page biz">
    <PageHeader title="Team" sub={`${members.length} ${members.length === 1 ? "person" : "people"}`} />
    {failed && <Alert tone="danger" title={failed} />}
    <div className={canInvite ? "biz-two" : "col"}>
      <section aria-label="Members">
        <div className="list" role="list">
          {members.map((m) => (
            <div key={m.userId} role="listitem" className="list-row has-tile">
              <Avatar name={m.name} />
              <div className="list-main"><b>{m.name}</b><span>{roleName(m.role)}</span></div>
              {m.removable && <Confirm variant="ghost" danger trigger="Remove" label={`Remove ${m.name}`} title={`Remove ${m.name}?`} onConfirm={() => remove(m.userId)}>They lose access to this agency.</Confirm>}
            </div>
          ))}
        </div>
      </section>
      {canInvite && (
        <section className="card" aria-label="Invite someone">
          <h2>Invite someone</h2>
          <Select label="Role" value={role} onChange={(v) => { setRole(v); setLink(""); }} options={[...(agency.role === "owner" ? ["admin"] : []), "member", "viewer"]} />
          <button type="button" className="btn btn-primary" onClick={invite}>Create invite link</button>
          {link && <>
            <label className="field"><span className="label">Send this link. It works once, for 7 days.</span><input className="input" readOnly value={link} onFocus={(e) => e.target.select()} /></label>
            <button type="button" className="btn btn-secondary" onClick={() => void navigator.clipboard.writeText(link)}>Copy invite link</button>
          </>}
        </section>
      )}
    </div>
  </div>);
}
