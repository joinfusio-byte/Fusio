"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Badge, DummyBadge, Section, Thread } from "@fusio/ui";
import { api, apiAll, toCard, useLoad, type ApiCampaign } from "../../lib/api";
import { isDummy } from "../../lib/dummy";
import type { Work } from "../../lib/work";
import { actionFirst, views, type Mine, type Notice, type Pill, type View } from "../../lib/work-status";
import { initials, threadOf, whoActs } from "./status";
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

/** Loads what Work, Saved, Deliverables and Notifications share, and tells the menus the same numbers. */
export function useHub() {
  const state = useLoad(load, true);
  const { data } = state;
  const jumped = useRef(false);
  useEffect(() => {
    if (!data) return;
    dispatchEvent(new CustomEvent<Counts>("fusio-counts", { detail: countsOf(data) }));
    // A button on another screen can point at one card. Jump there once, not after every save.
    if (!jumped.current && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" });
    jumped.current = true;
  }, [data]);
  return state;
}
export const send = (path: string, method: string, body?: unknown) => api("creator", path, method, body);

const pillTone = { red: "danger", amber: "warning", green: "paid", accent: "barter", grey: "neutral" } as const;
export const PillBadge = ({ pill }: { pill?: Pill }) => (pill ? <Badge tone={pillTone[pill.tone]}>{pill.text}</Badge> : null);

/** Business initials in a blush square: the business side of a collaboration. */
export const Logo = ({ name }: { name: string }) => <span className="wk-logo" aria-hidden>{initials(name)}</span>;

/** One collaboration: who, what, pay, where it stands on the thread, then whatever the screen adds. */
export function WorkCard({ v, slug, amount, label, pill, note, className = "", children }: { v: View; slug?: string; amount: string; label: string; pill?: Pill; note?: ReactNode; className?: string; children?: ReactNode }) {
  const { a } = v;
  const t = threadOf(v);
  // A campaign title that already names the brand does not need the name again underneath.
  const named = a.campaignTitle.toLowerCase().includes(a.agencyName.trim().toLowerCase());
  return (
    <article id={`item-${a.id}`} className={`card wk-card ${className}`}>
      <div className="wk-top">
        <Logo name={a.agencyName} />
        <p className="wk-who">{!named && <b>{a.agencyName}</b>}{a.area && <span>{a.area}</span>}{named && !a.area && <span>{a.agencyName}</span>}</p>
        <div className="wk-badges">{(isDummy(a.id) || isDummy(a.campaignId)) && <DummyBadge />}<PillBadge pill={pill} /></div>
      </div>
      <h3 className="wk-title">{slug ? <Link href={`/campaigns/${slug}`}>{a.campaignTitle}</Link> : a.campaignTitle}</h3>
      <p className="wk-pay"><span className="money">{amount}</span><span>{label}</span></p>
      <Thread at={t.at} ended={t.ended} label={t.ended ? <>Thread ended · <b>{t.word}</b></> : <>Step {t.at} · <b>{t.word}</b></>} note={note ?? whoActs(v)} />
      {t.ended && a.exitReason && <p className="small muted">{a.exitReason}</p>}
      {children}
    </article>
  );
}

export function Facts({ items }: { items: [string, ReactNode, ReactNode?][] }) {
  return <dl className="kv wk-facts">{items.map(([k, value, sub]) => <div key={k}><dt>{k}</dt><dd>{value}{sub && <small>{sub}</small>}</dd></div>)}</dl>;
}

const tabs = [["/my-campaigns", "Mine", "action"], ["/saved", "Saved", "saved"], ["/deliverables", "Deliverables", "action"], ["/notifications", "Updates", "unread"]] as const;

/** The frame the four Work screens share: one title, one sentence, the switch between them. */
export function WorkPage({ title, answer, data, children }: { title: string; answer: ReactNode; data: HubData; children: ReactNode }) {
  const path = usePathname();
  const counts = countsOf(data);
  return (
    <div className="page wk">
      <header className="page-head"><div><h1>{title}</h1><p>{answer}</p></div></header>
      <nav className="seg wk-tabs" aria-label="Your campaigns">
        {tabs.map(([href, label, key]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}{counts[key] > 0 && <span className="count">{counts[key]}</span>}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}

export function Group({ id, title, note, action, list, children }: { id: string; title: string; note?: ReactNode; action?: ReactNode; list?: boolean; children: ReactNode }) {
  return <Section id={id} title={title} sub={note} action={action}><div className={list ? "list" : "wk-grid"}>{children}</div></Section>;
}

/** Shaped like a page of work cards, so nothing jumps when they arrive. */
export function WorkSkeleton({ title }: { title: string }) {
  return (
    <div className="page" role="status" aria-label={`Loading ${title.toLowerCase()}`}>
      <div className="col tight" aria-hidden><div className="skel" style={{ height: 32, width: "40%" }} /><div className="skel" style={{ height: 14, width: "60%" }} /></div>
      <div className="wk-grid" aria-hidden>{[0, 1, 2].map((i) => (
        <div key={i} className="card wk-card">
          <div className="wk-top"><div className="skel wk-logo" /><div className="col tight" style={{ flex: 1 }}><div className="skel" style={{ height: 12, width: "50%" }} /><div className="skel" style={{ height: 12, width: "30%" }} /></div></div>
          <div className="skel" style={{ height: 18, width: "70%" }} />
          <div className="skel" style={{ height: 24, width: "35%" }} />
          <div className="skel" style={{ height: 4 }} />
          <div className="skel" style={{ height: 40 }} />
        </div>
      ))}</div>
    </div>
  );
}
