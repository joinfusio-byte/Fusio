"use client";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../lib/api";
import { Pending, useGuest } from "../load";

type Circle = { id: string; slug: string; name: string; description: string; members: number; joined: boolean };
const load = () => api<{ items: Circle[] }>("creator", "/circles");

export default function Circles() {
  const { data, error, reload } = useLoad(load);
  const guest = useGuest();
  const [failed, setFailed] = useState("");
  if (!data) return <><h1>Circles</h1><Pending noTitle error={error} retry={reload} /></>;
  const join = (id: string) => { setFailed(""); api("creator", `/circles/${id}/join`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (<>
    <h1>Circles</h1>
    <p className="muted">Join a circle for your city or interest. No campaign needed.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="No circles yet" />}
    {data.items.map((c) => (
      <article key={c.id} className="card col" style={{ overflowWrap: "anywhere" }}>
        <h2>{c.name}</h2>
        <p>{c.description}</p>
        <p className="muted small">{c.members} {c.members === 1 ? "member" : "members"}{c.joined ? " · Joined" : ""}</p>
        {!c.joined && !guest && <button type="button" className="btn btn-primary" onClick={() => join(c.id)}>Join {c.name}</button>}
        <Link className={c.joined ? "btn btn-primary" : "btn btn-outline"} href={`/circles/${c.slug}`}>Open {c.name}</Link>
      </article>
    ))}
  </>);
}
