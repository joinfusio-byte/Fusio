"use client";
import Link from "next/link";
import { useState } from "react";
import { Briefcase, Camera, EmptyState, Heart, MapPin, Megaphone, Star, Storefront, Users, VideoCamera } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import { CircleTabs } from "../../../../features/circles/tabs";

type Circle = { id: string; slug: string; name: string; description: string; members: number; joined: boolean; canJoin?: boolean };
const load = () => api<{ items: Circle[] }>("creator", "/circles");
// Same circle, same icon and colour every visit: picked from its words, else from its name.
const TILES = ["var(--primary-soft)", "var(--blush)", "var(--surface-2)", "var(--sage)", "var(--tan)"] as const;
function tile(c: Circle) {
  const words = `${c.name} ${c.description}`.toLowerCase();
  const Icon = /food|cafe|restaurant|taste/.test(words) ? Storefront
    : /photo|shoot|camera/.test(words) ? Camera
    : /reel|video|content|creator/.test(words) ? VideoCamera
    : /beauty|makeup|salon|fashion|style/.test(words) ? Star
    : /fitness|gym|health|yoga/.test(words) ? Heart
    : /business|brand|agency|marketing/.test(words) ? Megaphone
    : /job|work|career/.test(words) ? Briefcase
    : /city|chennai|coimbatore|madurai|salem|erode|tirupur|trichy|local/.test(words) ? MapPin
    : Users;
  const at = [...c.slug].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TILES.length;
  return { Icon, colour: TILES[at] };
}

export default function Circles() {
  const { data, error, reload } = useLoad(load);
  const guest = useGuest();
  const [failed, setFailed] = useState("");
  const [q, setQ] = useState("");
  const [mine, setMine] = useState(false);
  if (!data) return <><h1>Circles</h1><Pending noTitle error={error} retry={reload} /></>;
  const join = (id: string) => { setFailed(""); api("creator", `/circles/${id}/join`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  const joinedCount = data.items.filter((c) => c.joined).length;
  const shown = data.items.filter((c) => (!mine || c.joined) && `${c.name} ${c.description}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (<div className="ci">
    <h1>Circles</h1>
    <CircleTabs on="circles" />
    <p>Join a circle for your city or interest. No campaign needed. PR briefs posted in a circle stay in that circle — they never appear on Discover.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!data.items.length && <EmptyState title="No circles yet"><p>Circles for your city and interests will appear here. Until then, browse open campaigns.</p><Link className="btn btn-primary" href="/discover">Browse campaigns</Link></EmptyState>}
    {data.items.length > 0 && <div className="ci-tools">
      {joinedCount > 0 && <div className="ci-seg" role="group" aria-label="Which circles">
        <button type="button" aria-pressed={!mine} onClick={() => setMine(false)}>All circles</button>
        <button type="button" aria-pressed={mine} onClick={() => setMine(true)}>My circles</button>
      </div>}
      <input className="input ci-search" type="search" aria-label="Search circles" placeholder="Search circles" value={q} onChange={(e) => setQ(e.target.value)} />
    </div>}
    {data.items.length > 0 && !shown.length && <EmptyState title={mine && !q ? "You have not joined a circle yet" : "No circle matches that search"}>{q ? <><p>Check the spelling, or clear the search to see every circle.</p><button type="button" className="btn btn-primary" onClick={() => setQ("")}>Clear search</button></> : <><p>Join a circle below and it will show here.</p><button type="button" className="btn btn-primary" onClick={() => setMine(false)}>Show all circles</button></>}</EmptyState>}
    <div className="ci-grid">{shown.map((c) => { const { Icon, colour } = tile(c); return (
      <article key={c.id} className="ci-card">
        <div className="ci-card-head">
          <span className="ci-tile" aria-hidden style={{ background: colour }}><Icon size={22} /></span>
          {c.joined && <span className="ci-pill sage">Joined</span>}
          {!c.joined && !guest && !c.canJoin && <span className="ci-pill gold">Approval pending</span>}
        </div>
        <h2>{c.name}</h2>
        <p>{c.description}</p>
        <p className="ci-members">{c.members === 0 ? "New circle. Be the first to join." : `${c.members} ${c.members === 1 ? "member" : "members"}`}</p>
        {!c.joined && !guest && !c.canJoin && <p className="muted small">You can browse; joining unlocks after approval.</p>}
        <div className="ci-actions">
          {!c.joined && !guest && c.canJoin && <button type="button" className="btn btn-primary" onClick={() => join(c.id)}>Join {c.name}</button>}
          <Link className={c.joined || guest || !c.canJoin ? "btn btn-primary" : "btn btn-outline"} href={`/circles/${c.slug}`}>Open {c.name}</Link>
        </div>
      </article>
    ); })}</div>
  </div>);
}
