"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import { CircleTabs } from "../../../../features/circles/tabs";

type Circle = { id: string; slug: string; name: string; description: string; members: number; joined: boolean; canJoin?: boolean };
const load = () => api<{ items: Circle[] }>("creator", "/circles");

export default function Circles() {
  const { data, error, reload } = useLoad(load);
  const guest = useGuest();
  const [failed, setFailed] = useState("");
  const [q, setQ] = useState("");
  if (!data) return <><h1>Circles</h1><Pending noTitle error={error} retry={reload} /></>;
  const join = (id: string) => { setFailed(""); api("creator", `/circles/${id}/join`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  const shown = data.items.filter((c) => `${c.name} ${c.description}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (<div className="ci">
    <h1>Circles</h1>
    <CircleTabs on="circles" />
    <p>Join a circle for your city or interest. No campaign needed.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="No circles yet"><p>Circles for your city and interests will appear here. Until then, browse open campaigns.</p><Link className="btn btn-primary" href="/discover">Browse campaigns</Link></EmptyState>}
    {data.items.length > 0 && <input className="input ci-search" type="search" aria-label="Search circles" placeholder="Search circles" value={q} onChange={(e) => setQ(e.target.value)} />}
    {data.items.length > 0 && !shown.length && <p role="status">No circle matches that search.</p>}
    <div className="ci-grid">{shown.map((c) => (
      <article key={c.id} className="ci-card">
        <h2>{c.name}</h2>
        <p>{c.description}</p>
        <p>{c.members === 0 ? "New circle. Be the first to join." : `${c.members} ${c.members === 1 ? "member" : "members"}${c.joined ? ", you joined" : ""}`}</p>
        {!c.joined && !guest && c.canJoin && <button type="button" className="btn btn-outline" onClick={() => join(c.id)}>Join {c.name}</button>}
        {!c.joined && !guest && !c.canJoin && <p className="muted small">Approval pending — you can browse, joining unlocks after approval.</p>}
        <Link className={c.joined || guest || !c.canJoin ? "btn btn-outline" : "ci-open"} href={`/circles/${c.slug}`}>Open {c.name}</Link>
      </article>
    ))}</div>
  </div>);
}
