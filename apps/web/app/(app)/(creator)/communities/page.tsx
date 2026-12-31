"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { api, useLoad, type Page } from "../../../../lib/api";
import { Pending } from "../../load";
import { CircleTabs } from "../../../../features/circles/tabs";

const load = async () => {
  const [mine, blocks] = await Promise.all([api<Page<{ id: string; title: string; agencyName: string }>>("creator", "/me/communities"), api<Page<{ id: string; name: string }>>("creator", "/me/blocks")]);
  return { items: mine.items, blocked: blocks.items };
};

export default function Communities() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return (<>
    <div className="ci"><h1>Campaign rooms</h1><CircleTabs on="rooms" /></div>
    {!data.items.length && <EmptyState title="No campaign rooms yet"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>}
    <div className="ci-grid">{data.items.map((c) => <article key={c.id} className="card col"><h2>{c.title}</h2><p className="muted">{c.agencyName}</p><Link className="btn btn-primary" href={`/communities/${c.id}`} aria-label={`Open ${c.title} room`}>Open room</Link></article>)}</div>
    {data.blocked.length > 0 && <h2>Blocked accounts</h2>}
    {data.blocked.map((b) => <article key={b.id} className="card row justify-between"><span>{b.name}</span><button type="button" className="btn btn-outline btn-sm" aria-label={`Unblock ${b.name}`} onClick={() => void api("creator", `/me/blocks/${b.id}`, "DELETE").then(reload, reload)}>Unblock</button></article>)}
  </>);
}
