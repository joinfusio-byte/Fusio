"use client";
import Link from "next/link";
import { EmptyState, ListGroup, ListRow, PageHeader } from "@fusio/ui";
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
  return (<div className="page">
    <PageHeader title="Campaign rooms" />
    <CircleTabs on="rooms" />
    {!data.items.length && <EmptyState title="No campaign rooms yet" action={<Link className="btn btn-primary" href="/home">Browse campaigns</Link>} />}
    {data.items.length > 0 && <div className="grid">{data.items.map((c) => <article key={c.id} className="card col"><h2>{c.title}</h2><p className="muted">{c.agencyName}</p><Link className="btn btn-primary" href={`/communities/${c.id}`} aria-label={`Open ${c.title} room`}>Open room</Link></article>)}</div>}
    {data.blocked.length > 0 && <ListGroup title="Blocked accounts">{data.blocked.map((b) => <ListRow key={b.id} title={b.name} end={<button type="button" className="btn btn-secondary btn-sm" aria-label={`Unblock ${b.name}`} onClick={() => void api("creator", `/me/blocks/${b.id}`, "DELETE").then(reload, reload)}>Unblock</button>} />)}</ListGroup>}
  </div>);
}
