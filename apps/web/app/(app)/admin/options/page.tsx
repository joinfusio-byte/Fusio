"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, useLoad, type Options } from "../../../../lib/api";
import { Pending } from "../../load";

// The queue call fails for anyone who is not an admin, so this page does too.
const load = async () => {
  await api("admin", "/admin/queue");
  return api<Options>("admin", "/options");
};

export default function AdminOptions() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  if (!data) return <><h1>Cities and categories</h1><Pending noTitle error={error} retry={reload} /></>;
  const change = (path: string, kind: "category" | "city", name: string, done?: () => void) => {
    setFailed("");
    api("admin", path, "POST", { kind, name }).then(() => { done?.(); return reload(); }, (e: Error & { fields?: Record<string, string> }) => setFailed(e.fields ? Object.values(e.fields).join(". ") : e.message));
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
    {list("category", "Categories", "category", data.categories)}
    <p className="muted small">"Other" is always a category.</p>
  </>);
}
