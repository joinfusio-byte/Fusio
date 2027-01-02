"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog, EmptyState, Tabs } from "@fusio/ui";
import { api, apiAll, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import "../../../../../features/admin/admin.css";

type User = { id: string; name: string; createdAt: string; suspended: boolean; creator: boolean; agency: boolean };
type Agency = { kind: "agency" | "brand"; id: string; name: string; verifiedAt: string | null; members: number; campaigns: number; proofUploaded?: boolean };
type Campaign = { id: string; title: string; agencyName: string; status: string; deadline: string; removed: boolean; featured: boolean; applications: number };
type Kind = "users" | "agencies" | "campaigns";

const names: Record<Kind, string> = { users: "Users", agencies: "Agencies", campaigns: "Campaigns" };
const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const many = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

function describe(kind: Kind, row: User | Agency | Campaign) {
  if (kind === "users") {
    const u = row as User;
    return { title: u.name, detail: [`Joined ${day(u.createdAt)}`, u.creator && "Creator", u.agency && "Agency member", u.suspended && "Suspended"] };
  }
  if (kind === "agencies") {
    const a = row as Agency;
    // A closed agency keeps its row but has no members.
    return { title: a.name, detail: [a.kind === "brand" ? "Brand" : "Agency", !a.members ? "Closed" : a.verifiedAt ? `Verified ${day(a.verifiedAt)}` : "Not verified", many(a.members, "member"), many(a.campaigns, "campaign")] };
  }
  const c = row as Campaign;
  return { title: c.title, detail: [c.agencyName, c.removed ? "Taken down" : c.status, c.featured && "Featured", `Apply by ${day(c.deadline)}`, many(c.applications, "application")] };
}

function List({ kind }: { kind: Kind }) {
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  // The header search lands here as ?q=, scoped to users.
  useEffect(() => { const fromHeader = new URLSearchParams(location.search).get("q") ?? ""; if (fromHeader) { setTyped(fromHeader); setQ(fromHeader); } }, []);
  // The server searches, so names beyond the first 500 rows are found too.
  const load = useCallback(() => apiAll<User | Agency | Campaign>("admin", `/admin/${kind}${q ? `?q=${encodeURIComponent(q)}` : ""}`), [kind, q]);
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  const takeDown = (id: string) => { setFailed(""); api("admin", `/admin/campaigns/${id}/remove`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  const feature = (id: string, featured: boolean) => { setFailed(""); api("admin", `/admin/campaigns/${id}/feature`, "POST", { featured }).then(reload, (e: Error) => setFailed(e.message)); };
  const viewProof = (id: string) => { setFailed(""); api<{ url: string }>("admin", `/admin/agencies/${id}/proof`).then((r) => window.open(r.url, "_blank", "noopener"), (e: Error) => setFailed(e.message)); };
  if (!data) return <Pending error={error} retry={reload} />;
  const shown = data.items.map((row) => {
    const c = row as Campaign;
    return { id: row.id, ...describe(kind, row), live: kind === "campaigns" && c.status === "published", featured: c.featured, removable: kind === "campaigns" && c.status !== "draft" && !c.removed, proof: kind === "agencies" && !!(row as Agency).proofUploaded };
  });
  return (<>
    <form role="search" className="ad-search" onSubmit={(e) => { e.preventDefault(); setQ(typed.trim()); }}>
      <label className="field">{kind === "campaigns" ? "Title or agency" : "Name"}<input className="input" type="text" inputMode="search" enterKeyHint="search" maxLength={80} value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
      <button type="submit" className="btn btn-outline">Search {kind}</button>
    </form>
    {error && <p role="alert" className="alert al-err">{error}</p>}
    <p role="status" className="muted small">{q ? `${many(shown.length, "result")} for "${q}"` : `${many(shown.length, "result")} shown`}{shown.length >= 500 ? " (first 500 — search to find the rest)" : ""}</p>
    {!shown.length && <EmptyState title={q ? "No matches" : `No ${kind} yet`}>{q ? <><p>No {kind} match “{q}”. Check the spelling, or clear the search.</p><button type="button" className="btn btn-primary" onClick={() => { setTyped(""); setQ(""); }}>Clear search</button></> : <p>{names[kind]} will appear here as people join.</p>}</EmptyState>}
    {failed && <p role="alert" className="alert al-err">{failed}</p>}
    {shown.length > 0 && <div className="table-wrap"><table className="fl-table">
      <thead><tr><th scope="col">{kind === "campaigns" ? "Title" : "Name"}</th><th scope="col">Details</th>{kind !== "users" && <th scope="col">Actions</th>}</tr></thead>
      <tbody>{shown.map(({ id, title, detail, live, featured, removable, proof }) => (
        <tr key={id}>
          <th scope="row">{title}</th>
          <td>{detail.filter(Boolean).join(" · ")}</td>
          {kind === "agencies" && <td>{proof ? <button type="button" className="btn btn-outline btn-sm" aria-label={`View proof for ${title}`} onClick={() => viewProof(id)}>View proof</button> : <span className="muted small">No proof</span>}</td>}
          {kind === "campaigns" && <td><div className="row">
            {live && <Link className="btn btn-outline btn-sm" href={`/campaigns/${id}`}>Open campaign</Link>}
            {(live || featured) && <button type="button" className="btn btn-outline btn-sm" aria-label={`${featured ? "Stop featuring" : "Feature"} ${title}`} onClick={() => feature(id, !featured)}>{featured ? "Stop featuring" : "Feature"}</button>}
            {removable && <ConfirmDialog trigger={`Take down ${title}`} title={`Take down ${title}?`} onConfirm={() => takeDown(id)}>It is closed for good and waiting applications are closed. The agency and creators are told. Work already agreed can still be finished or cancelled. This cannot be undone.</ConfirmDialog>}
          </div></td>}
        </tr>
      ))}</tbody>
    </table></div>}
  </>);
}

export default function AdminLists() {
  const [kind, setKind] = useState<Kind>("users");
  // Header nav: Campaigns lands on ?kind=campaigns, Users on the plain list.
  useEffect(() => { const k = new URLSearchParams(location.search).get("kind"); if (k === "campaigns" || k === "agencies" || k === "users") setKind(k); }, []);
  return (<div className="page ad-page">
    <h1>{names[kind]}</h1>
    <Tabs label="List" value={kind} onChange={setKind} tabs={(Object.keys(names) as Kind[]).map((k) => ({ key: k, label: names[k] }))} />
    {/* A new key drops the old rows, so one kind is never read as another. */}
    <List key={kind} kind={kind} />
  </div>);
}
