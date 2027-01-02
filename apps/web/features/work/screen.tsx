"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { countsOf, type HubData } from "./cards";

const tabs = [["/my-campaigns", "Mine", "action"], ["/saved", "Saved", "saved"], ["/deliverables", "Deliverables", "action"], ["/notifications", "Updates", "unread"]] as const;

export function WorkTabs({ data }: { data: HubData }) {
  const path = usePathname();
  const counts = countsOf(data);
  return <nav className="chips scroll wk-jump" aria-label="Your campaigns">{tabs.map(([href, label, key]) => <Link key={href} className="chip" href={href} aria-current={path === href ? "page" : undefined}>{label}{counts[key] > 0 && <span className="count">{counts[key]}</span>}</Link>)}</nav>;
}

export function Screen({ title, summary, data, children }: { title: string; summary: ReactNode; data: HubData; children: ReactNode }) {
  return <div className="page"><header className="page-head"><div><h1>{title}</h1><p>{summary}</p></div></header><WorkTabs data={data} />{children}</div>;
}

export function Group({ id, title, note, action, list, children }: { id: string; title: string; note?: string; action?: ReactNode; list?: boolean; children: ReactNode }) {
  return (
    <section id={id} className="section" aria-label={title}>
      <div className="section-head"><div><h2>{title}</h2>{note && <p>{note}</p>}</div>{action}</div>
      <div className={list ? "wk-list" : "wk-grid"}>{children}</div>
    </section>
  );
}
