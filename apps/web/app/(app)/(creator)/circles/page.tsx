"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import { CircleTabs } from "../../../../features/circles/tabs";

type Circle = { id: string; slug: string; name: string; description: string; members: number; joined: boolean };
const load = () => api<{ items: Circle[] }>("creator", "/circles");

export default function Circles() {
  const { data, error, reload } = useLoad(load);
  const guest = useGuest();
  const [failed, setFailed] = useState("");
  if (!data) return <><h1>Circles</h1><Pending noTitle error={error} retry={reload} /></>;
  const join = (id: string) => { setFailed(""); api("creator", `/circles/${id}/join`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (<div className="ci">
    <h1>Circles</h1>
    <CircleTabs on="circles" />
    <p>Join a circle for your city or interest. No campaign needed.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="No circles yet" />}
    <div className="ci-grid">{data.items.map((c) => (
      <article key={c.id} className="ci-card">
        <h2>{c.name}</h2>
        <p>{c.description}</p>
        <p>{c.members} {c.members === 1 ? "member" : "members"}{c.joined ? ", you joined" : ""}</p>
        {!c.joined && !guest && <button type="button" className="btn btn-primary" onClick={() => join(c.id)}>Join {c.name}</button>}
        <Link className={c.joined ? "btn btn-primary" : "btn btn-outline"} href={`/circles/${c.slug}`}>Open {c.name}</Link>
      </article>
    ))}</div>
  </div>);
}
