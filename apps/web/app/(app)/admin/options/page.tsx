"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, useLoad, type Options } from "../../../../lib/api";
import { Pending } from "../../load";

// The queue call fails for anyone who is not an admin, so this page does too.
const load = async () => {
  await api("admin", "/admin/queue");
  const [options, circles, instagram] = await Promise.all([api<Options>("admin", "/options"), api<{ items: { id: string; name: string; members: number }[] }>("admin", "/circles"), api<{ ready: boolean; missing: string[]; redirectUri: string | null }>("admin", "/admin/instagram-setup")]);
  return { ...options, circles: circles.items, instagram };
};

export default function AdminOptions() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  if (!data) return <><h1>Cities and categories</h1><Pending noTitle error={error} retry={reload} /></>;
  const change = (path: string, kind: "category" | "city", name: string, done?: () => void) => {
    setFailed("");
    api("admin", path, "POST", { kind, name }).then(() => { done?.(); return reload(); }, (e: Error & { fields?: Record<string, string> }) => setFailed(e.fields ? Object.values(e.fields).join(". ") : e.message));
  };
  const circle = (path: string, method: string, body?: object, done?: () => void) => {
    setFailed("");
    api("admin", path, method, body).then(() => { done?.(); return reload(); }, (e: Error & { fields?: Record<string, string> }) => setFailed(e.fields ? Object.values(e.fields).join(". ") : e.message));
  };
  const list = (kind: "category" | "city", title: string, one: string, names: string[]) => (<>
    <h2>{title}</h2>
    <form className="card col" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; change("/admin/options", kind, String(new FormData(form).get("name")), () => form.reset()); }}>
      <label>New {one}<input className="input" name="name" required maxLength={40} /></label>
      <button className="btn btn-primary">Add {one}</button>
    </form>
    {!names.length && <EmptyState title={`No ${title.toLowerCase()} yet`} />}
    {names.map((name) => (
      <article key={name} className="card row" style={{ justifyContent: "space-between", overflowWrap: "anywhere" }}>
        <h3>{name}</h3>
        <ConfirmDialog trigger={`Remove ${name}`} title={`Remove ${name}?`} onConfirm={() => change("/admin/options/remove", kind, name)}>It can no longer be chosen. Campaigns and profiles that already use it keep it.</ConfirmDialog>
      </article>
    ))}
  </>);
  return (<>
    <h1>Cities and categories</h1>
    <Link href="/admin">Back to Admin</Link>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {list("city", "Cities", "city", data.cities)}
    <section className="card col" aria-label="Instagram setup">
      <h2>Instagram connection: {data.instagram.ready ? "Ready" : "Config needed"}</h2>
      {data.instagram.ready ? <p>Creators can connect from their profile. Meta App Review is needed before people without a role on the Meta app can use it.</p> : <>
        <p>Creators see "Not switched on yet". Set these on the API project, then redeploy. Steps are in docs/19-instagram.md.</p>
        <ul>{data.instagram.missing.map((name) => <li key={name}><code>{name}</code></li>)}</ul>
      </>}
    </section>
    {list("category", "Categories", "category", data.categories)}
    <p className="muted small">"Other" is always a category.</p>
    <h2>Circles</h2>
    <form className="card col" onSubmit={(e) => {
      e.preventDefault();
      const el = e.currentTarget, form = new FormData(el);
      circle("/admin/circles", "POST", { name: String(form.get("name")), description: String(form.get("description")) }, () => el.reset());
    }}>
      <label>Circle name (letters and numbers)<input className="input" name="name" required maxLength={41} /></label>
      <label>Short description<input className="input" name="description" required maxLength={200} /></label>
      <button className="btn btn-primary">Add circle</button>
    </form>
    {data.circles.map((c) => (
      <article key={c.id} className="card row" style={{ justifyContent: "space-between", overflowWrap: "anywhere" }}>
        <h3><Link href={`/circles/${c.name.slice(1)}`}>{c.name}</Link></h3>
        <ConfirmDialog trigger={`Remove ${c.name}`} title={`Remove ${c.name}?`} onConfirm={() => circle(`/admin/circles/${c.id}`, "DELETE")}>The circle is hidden with its posts.</ConfirmDialog>
      </article>
    ))}
  </>);
}
