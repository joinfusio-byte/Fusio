"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { MenuIcon, Plus, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { Bell } from "./bell";
import { useGuest } from "../../app/(app)/load";
import { TopSearch } from "./search";
import { Account } from "./account";
import { Logo } from "../../app/logo";
import { actions, activeHref, groups, pill, sideOf, type Item } from "./nav";
import "./shell.css";

function Panel({ open, onOpen, trigger, label, title, children }: { open: boolean; onOpen: (v: boolean) => void; trigger: ReactNode; label: string; title: string; children: ReactNode }) {
  return (
    <Sheet open={open} onOpenChange={onOpen}>
      <SheetTrigger className="fl-icon" aria-label={label}>{trigger}</SheetTrigger>
      <SheetContent className="fl-sheet">
        <div className="fl-head"><SheetTitle>{title}</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X size={24} aria-hidden /></SheetClose></div>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function Shell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePathname();
  const guest = useGuest();
  const side = sideOf(path);
  const [sheet, setSheet] = useState<"menu" | "add">();
  const [counts, setCounts] = useState<{ action: number; saved: number }>();
  useEffect(() => setSheet(undefined), [path]);
  useEffect(() => {
    const take = (e: Event) => setCounts((e as CustomEvent<{ action: number; saved: number }>).detail);
    addEventListener("fusio-counts", take);
    return () => removeEventListener("fusio-counts", take);
  }, []);

  // Visitors do not see screens that need an account.
  const shown = groups[side].filter((g) => !(guest && side === "creator" && g.title === "Me"));
  const current = activeHref(path, shown.flatMap((g) => g.items));
  const bar = pill[side].map((x) => (guest && x.href === "/profile" ? { ...x, href: "/login" } : x));
  const barOn = activeHref(path, bar);
  const badge = (href: string) => (href === "/my-campaigns" ? counts?.action : href === "/saved" ? counts?.saved : 0) || 0;
  const link = ({ href, label, icon: Icon }: Item) => (
    <Link key={href} href={href} aria-current={current === href ? "page" : undefined} onClick={() => setSheet(undefined)}>
      <Icon size={21} aria-hidden />{label}{badge(href) > 0 && <b>{badge(href)}</b>}
    </Link>
  );
  const nav = shown.map((g) => <section key={g.title} aria-label={g.title}><h3>{g.title}</h3>{g.items.map(link)}</section>);
  const tab = ({ href, label, icon: Icon }: Item) => <Link key={href} href={href} aria-current={barOn === href ? "page" : undefined}><Icon size={22} aria-hidden /><span>{label}</span></Link>;
  const add = actions[side === "business" ? "business" : guest ? "guest" : "creator"];

  // Creators and visitors get the landing page's top header on desktop. Other sides keep the sidebar.
  const up = side === "creator";
  const top: [href: string, label: string][] = guest
    ? [["/discover", "Campaigns"], ["/brand", "For brands"], ["/#how", "How it works"]]
    : [["/home", "Home"], ["/discover", "Discover"], ["/my-campaigns", "My campaigns"], ["/saved", "Saved"], ["/deliverables", "Deliverables"], ["/circles", "Circles"], ["/profile", "Profile"]];

  return (
    <div className={up ? "shell fl fl-up" : "shell fl"}>
      <a className="fl-skip" href="#content">Skip to content</a>
      <aside className="fl-side"><Logo /><nav aria-label="Main">{nav}</nav></aside>
      <header className="fl-top">
        <div className="fl-phone">
          <Panel open={sheet === "menu"} onOpen={(v) => setSheet(v ? "menu" : undefined)} label="Open menu" title="Menu" trigger={<MenuIcon size={22} aria-hidden />}>
            <nav className="fl-list" aria-label="All screens">{nav}</nav>
          </Panel>
          <Logo />
        </div>
        {up && (
          <div className="fl-brand">
            <Logo href={guest ? "/" : "/home"} />
          </div>
        )}
        {up && (
          <nav className="fl-links" aria-label="Main">
            {top.map(([href, label]) => <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}{badge(href) > 0 && <b>{badge(href)}</b>}</Link>)}
          </nav>
        )}
        <div className="fl-wide fl-find"><TopSearch /></div>
        <span className="fl-gap" />
        {guest && side === "creator" && <Link className="fl-join" href="/signup?as=creator">Join Fusio</Link>}
        <Bell />
        <Account />
      </header>
      <main id="content" tabIndex={-1}>{children}{footer}</main>
      {!!bar.length && (
        <nav className="fl-pill" aria-label="Main">
          {bar.slice(0, 2).map(tab)}
          {side !== "admin" && (
            <Panel open={sheet === "add"} onOpen={(v) => setSheet(v ? "add" : undefined)} label="What do you want to do?" title="What do you want to do?" trigger={<Plus size={22} aria-hidden />}>
              <div className="fl-actions">{add.map(([href, label, hint]) => <Link key={href} href={href} onClick={() => setSheet(undefined)}><b>{label}</b><span>{hint}</span></Link>)}</div>
            </Panel>
          )}
          {bar.slice(2).map(tab)}
        </nav>
      )}
    </div>
  );
}
