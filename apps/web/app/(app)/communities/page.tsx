"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { api, useLoad, type Page } from "../../../lib/api";
import { Pending } from "../load";

const load = () => api<Page<{ id: string; title: string; agencyName: string }>>("creator", "/me/communities");

export default function Communities() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return (<>
    <h1>Communities</h1>
    {!data.items.length && <EmptyState title="No communities yet"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>}
    {data.items.map((c) => <article key={c.id} className="card col"><h2>{c.title}</h2><p className="muted">{c.agencyName}</p><Link className="btn btn-primary" href={`/communities/${c.id}`}>Open community</Link></article>)}
  </>);
}
