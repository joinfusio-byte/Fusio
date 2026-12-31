"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { STEP_LABELS } from "@fusio/types";
import { api, apiAll, toCard, useLoad, type ApiCampaign } from "../../lib/api";
import type { Work } from "../../lib/work";
import { Icon, type IconName } from "../../app/(app)/glyph";
import { actionFirst, views, type Mine, type Notice, type Pill, type Tone, type View } from "../../lib/work-status";
import "./work.css";

const load = async () => {
  const [apps, work, saved, notices, open] = await Promise.all([
    apiAll<Mine>("creator", "/me/applications"), apiAll<Work>("creator", "/me/deliverables"), apiAll<ApiCampaign>("creator", "/me/saved"),
    apiAll<Notice>("creator", "/me/notifications"), apiAll<ApiCampaign>("creator", "/campaigns"),
  ]);
  return { apps: apps.items, work: work.items, saved: saved.items, notices: notices.items, slugs: new Map(open.items.map((c) => [c.id, toCard(c).slug])) };
};
export type HubData = Awaited<ReturnType<typeof load>>;
export type Counts = { action: number; saved: number; unread: number };
export const countsOf = (d: HubData): Counts => ({ action: actionFirst(views(d.apps, d.work)).length, saved: d.saved.length, unread: d.notices.filter((n) => !n.readAt).length });

/** Loads what all four screens share, and tells the menus the same numbers. */
export function useHub() {
  const state = useLoad(load, true);
  const { data } = state;
  const jumped = useRef(false);
  useEffect(() => {
    if (!data) return;
    dispatchEvent(new CustomEvent<Counts>("fusio-counts", { detail: countsOf(data) }));
    // A button on another screen can point at one card. Jump there once, not after every save.
    if (!jumped.current && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    jumped.current = true;
  }, [data]);
  return state;
}
export const send = (path: string, method: string, body?: unknown) => api("creator", path, method, body);

const tabs = [["/my-campaigns", "Mine", "action"], ["/saved", "Saved", "saved"], ["/deliverables", "Deliverables", "action"], ["/notifications", "Updates", "unread"]] as const;
export type Chip = { to: string; tone?: Tone; text: ReactNode };

export function Shell({ title, answer, chips = [], data, children }: { title: string; answer: ReactNode; chips?: Chip[]; data: HubData; children: ReactNode }) {
  const path = usePathname();
  const counts = countsOf(data);
  return (
    <div className="p6">
      <div>
        <h1>{title}</h1>
        <p className="p6-answer">{answer}</p>
      </div>
      <nav className="p6-tabs" aria-label="Your campaigns">{tabs.map(([href, label, key]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}{counts[key] > 0 && <b className={key === "action" ? "p6-urgent" : ""}>{counts[key]}</b>}</Link>
      ))}</nav>
      {chips.length > 0 && <ul className="p6-chips" aria-label="Quick summary">{chips.map((c, i) => <li key={i}><a className={`p6-chip p6-${c.tone ?? "accent"}`} href={`#${c.to}`}><i aria-hidden />{c.text}</a></li>)}</ul>}
      {children}
    </div>
  );
}

export function Group({ id, title, note, action, list, children }: { id: string; title: string; note?: ReactNode; action?: ReactNode; list?: boolean; children: ReactNode }) {
  return (
    <section className="p6-group" id={id} aria-label={title}>
      <div className="p6-group-head"><h2>{title}</h2>{note && <p>{note}</p>}{action}</div>
      <div className={list ? "p6-list" : "p6-grid"}>{children}</div>
    </section>
  );
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
export const Tile = ({ name }: { name: string }) => <span className={`p6-tile p6-tile${[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 5}`} aria-hidden>{initials(name)}</span>;

export function Head({ word, tone, pill, tick }: { word: string; tone: Tone; pill?: Pill; tick?: boolean }) {
  return <div className="p6-head"><p className={`p6-status p6-${tone}`}>{tick ? <span className="p6-tick" aria-hidden><Icon name="check" /></span> : <i aria-hidden />}{word}</p>{pill && <span className={`p6-pill p6-${pill.tone}`}>{pill.text}</span>}</div>;
}
export function Title({ name, title, area, amount, label }: { name: string; title: string; area?: string; amount: string; label: string }) {
  // A campaign title that already names the brand does not need the name again underneath.
  const named = title.toLowerCase().includes(name.trim().toLowerCase());
  return (
    <div className="p6-title">
      <Tile name={name} />
      <div className="p6-names"><h3>{title}</h3><p>{!named && <b>{name}</b>}{!named && area ? " · " : ""}{area}</p></div>
      <p className="p6-money"><strong>{amount}</strong><span title={label}>{label}</span></p>
    </div>
  );
}
export function Facts({ items }: { items: [string, string, string?][] }) {
  return <dl className="p6-facts">{items.map(([k, v, sub]) => <div key={k}><dt>{k}</dt><dd>{v}{sub && <small>{sub}</small>}</dd></div>)}</dl>;
}

const steps: readonly string[] = STEP_LABELS;
/** Always on screen. Barter work has no payment step. */
export function Stepper({ v }: { v: View }) {
  if (["Rejected", "Withdrawn", "Closed", "Cancelled"].includes(v.a.status))
    return <p className="p6-sent" role="status">{v.a.status}{v.a.exitReason ? ` — ${v.a.exitReason}` : ""}</p>;
  const shown = v.a.quotePaise ? steps : steps.slice(0, 7);
  const at = Math.max(0, Math.min(v.step, shown.length - 1));
  return <><ol className="p6-steps" aria-label="Application status" style={{ gridTemplateColumns: `repeat(${shown.length},minmax(0,1fr))` }}>{shown.map((s, i) => (
    <li key={s} className={i < v.step ? "done" : i === v.step ? "now" : ""} aria-current={i === v.step ? "step" : undefined}>
      <span aria-hidden>{i < v.step && <Icon name="check" />}</span>{s}<em className="sr-only">: {i < v.step ? "Done" : i === v.step ? "Current" : "Pending"}</em>
    </li>
  ))}</ol><p className="p6-stepof" aria-hidden>Step {at + 1} of {shown.length}</p></>;
}

export function Empty({ icon, title, line, href, cta }: { icon: IconName; title: string; line: string; href: string; cta: string }) {
  return <div className="p6-empty"><span aria-hidden><Icon name={icon} /></span><h2>{title}</h2><p>{line}</p><Link className="btn btn-primary" href={href}>{cta}</Link></div>;
}
