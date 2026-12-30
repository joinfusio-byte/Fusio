"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, CountUp, EmptyState, NumberField, Tabs } from "@fusio/ui";
import { api, useLoad } from "../../../lib/api";
import { Pending } from "../load";
import { PushToggle } from "../push-toggle";

type Queue = { limits?: Partial<Record<"creator" | "agency", number>>; instagram?: { userId: string; name: string; handle: string; code: string; followers: number; verified: boolean }[]; counts?: Record<"people" | "newPeople" | "creators" | "agencies" | "verifiedAgencies" | "publishedCampaigns" | "applications" | "finishedWork", number>; agencies: { id: string; name: string }[]; reports: { id: string; reason: string; kind: string; body: string; imageUrl?: string | null }[]; errors: { id: string; name: string; path: string; requestId: string; createdAt: string }[]; suspended: { id: string; name: string }[]; activity?: { id: string; action: string; actorName: string; entityId: string; createdAt: string }[] };
const load = () => api<Queue>("admin", "/admin/queue");

export default function Admin() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  const [tab, setTab] = useState<"overview" | "checks" | "reports" | "logs">("overview");
  if (!data) return <><h1>Admin</h1><Pending noTitle error={error} retry={reload} /></>;
  const act = (path: string, body?: object) => { setFailed(""); api("admin", path, "POST", body).then(reload, (e: Error) => setFailed(e.message)); };
  return (<>
    <h1>Admin</h1>
    <PushToggle side="admin" />
    <Link className="btn btn-outline" href="/admin/lists">Users, agencies and campaigns</Link>
    <Link className="btn btn-outline" href="/admin/options">Cities and categories</Link>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    <Tabs label="Admin sections" value={tab} onChange={setTab} tabs={[{ key: "overview", label: "Overview" }, { key: "checks", label: "Checks", count: (data.instagram?.length ?? 0) + data.agencies.length }, { key: "reports", label: "Reports", count: data.reports.length }, { key: "logs", label: "Logs" }]} />
    {tab === "overview" && (<>
    {data.counts && (<>
      <h2>Numbers</h2>
      <article className="card col">
        <p>Accounts: <CountUp value={data.counts.people} /> (<CountUp value={data.counts.newPeople} /> new in the last 7 days)</p>
        <p>Creator profiles: <CountUp value={data.counts.creators} /></p>
        <p>Agencies: <CountUp value={data.counts.agencies} /> (<CountUp value={data.counts.verifiedAgencies} /> verified)</p>
        <p>Published campaigns: <CountUp value={data.counts.publishedCampaigns} /></p>
        <p>Applications: <CountUp value={data.counts.applications} /> (<CountUp value={data.counts.finishedWork} /> approved or paid)</p>
      </article>
    </>)}
    {data.limits && data.counts && (<>
      <h2>Places</h2>
      {([["creator", "Creator", data.counts.creators], ["agency", "Agency", data.counts.agencies]] as const).map(([kind, label, used]) => (
        <form key={`${kind}-${data.limits![kind]}`} className="card col" onSubmit={(e) => { e.preventDefault(); act("/admin/limits", { kind, max: Number(new FormData(e.currentTarget).get("max")) }); }}>
          <p>{label} places taken: {used}{data.limits![kind] === undefined ? ". No limit set." : ` of ${data.limits![kind]}`}</p>
          <label>{label} limit<NumberField name="max" min={0} max={1000000} required defaultValue={data.limits![kind]} /></label>
          <button className="btn btn-outline">Save {label.toLowerCase()} limit</button>
        </form>
      ))}
    </>)}
    </>)}
    {tab === "checks" && (<>
    <h2>Instagram checks</h2>
    {!data.instagram?.length && <EmptyState title="No checks waiting" />}
    {data.instagram?.map((i) => (
      <article key={i.userId} className="card col" style={{ overflowWrap: "anywhere" }}>
        <h3>{i.name}</h3>
        <p><a href={`https://www.instagram.com/${i.handle}/`} target="_blank" rel="noreferrer">@{i.handle}</a></p>
        <p>{i.verified ? "Username already verified." : <>Look for <b>{i.code}</b> in the bio.</>}</p>
        <p>Profile says <b>{i.followers.toLocaleString("en-IN")}</b> followers. Compare with Instagram.</p>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/admin/instagram/${i.userId}`, { handle: i.handle, approve: true, followers: i.followers })}>{i.verified ? "Count matches" : "Verify, count matches"}</button>
          {!i.verified && <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/instagram/${i.userId}`, { handle: i.handle, approve: true })}>Verify username only</button>}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/instagram/${i.userId}`, { handle: i.handle, approve: false })}>{i.verified ? "Count does not match" : "Decline"}</button>
        </div>
      </article>
    ))}
    <h2>Agencies to verify</h2>
    {!data.agencies.length && <EmptyState title="No agencies waiting" />}
    {data.agencies.map((a) => <article key={a.id} className="card col"><h3>{a.name}</h3><button type="button" className="btn btn-primary" onClick={() => act(`/admin/agencies/${a.id}/verify`)}>Verify</button></article>)}
    </>)}
    {tab === "reports" && (<>
    <h2>Reported content</h2>
    {!data.reports.length && <EmptyState title="No open reports" />}
    {data.reports.map((r) => (
      <article key={r.id} className="card col" style={{ overflowWrap: "anywhere" }}>
        <p className="muted small">Reported {r.kind}</p><p>{r.body}</p>
        {r.imageUrl && <img src={r.imageUrl} alt="Reported image" style={{ maxWidth: 240, borderRadius: 12 }} />}
       <p className="muted small">{r.reason}</p>
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/admin/reports/${r.id}`, { remove: true })}>Remove {r.kind}</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/reports/${r.id}`, { remove: false })}>Dismiss</button>
          {r.kind !== "agency profile" && r.kind !== "campaign cover" && <ConfirmDialog trigger="Suspend author" title="Suspend this person?" onConfirm={() => act(`/admin/reports/${r.id}/suspend`)}>The content is removed and they can no longer change anything.</ConfirmDialog>}
        </div>
      </article>
    ))}
    <h2>Suspended accounts</h2>
    {!data.suspended.length && <EmptyState title="Nobody is suspended" />}
    {data.suspended.map((u) => <article key={u.id} className="card col"><h3>{u.name}</h3><button type="button" className="btn btn-outline" onClick={() => act(`/admin/users/${u.id}/unsuspend`)}>Lift suspension</button></article>)}
    </>)}
    {tab === "logs" && (<>
    <h2>Recent activity</h2>
    {!data.activity?.length && <EmptyState title="No activity yet" />}
    {data.activity?.map((a) => <p key={a.id} className="small" style={{ overflowWrap: "anywhere" }}>{new Date(a.createdAt).toLocaleString()} - {a.actorName}: {a.action} ({a.entityId.slice(0, 8)})</p>)}
    <h2>Recent server errors</h2>
    {!data.errors.length && <EmptyState title="No errors recorded" />}
    {data.errors.map((e) => <p key={e.id} className="small" style={{ overflowWrap: "anywhere" }}>{new Date(e.createdAt).toLocaleString()} - {e.name} on {e.path} (request {e.requestId})</p>)}
    </>)}
  </>);
}
