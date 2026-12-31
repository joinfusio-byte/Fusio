"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CaretRight, Plus, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { Bell } from "./bell";
import { useGuest } from "../../app/(app)/load";
import { TopSearch } from "./search";
import { Account } from "./account";
import { Logo } from "../../app/logo";
import { actions, activeHref, businessActions, businessGroups, groups, pill, sideOf, visitorLinks, type BusinessKind, type Item } from "./nav";
import { api } from "../../lib/api";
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
  const [sheet, setSheet] = useState<"add">();
  const [counts, setCounts] = useState<{ action?: number; saved?: number; adminQueue?: number }>();
  const [kind, setKind] = useState<BusinessKind>();
  // Brand and agency share /agency routes; the kind decides the wording. Generic until it loads.
  useEffect(() => { if (side === "business") api<{ agencies: { kind?: string }[] }>("agency", "/me").then((me) => setKind(me.agencies[0]?.kind === "brand" ? "brand" : me.agencies[0]?.kind === "agency" ? "agency" : undefined), () => {}); }, [side]);
  useEffect(() => setSheet(undefined), [path]);
  // One underline for the header links, so it slides to the page you pick.
  const links = useRef<HTMLElement>(null);
  const [line, setLine] = useState<{ left: number; width: number }>();
  useEffect(() => {
    const nav = links.current;
    if (!nav) return setLine(undefined);
    const measure = () => {
      const on = nav.querySelector<HTMLElement>("a[aria-current]");
      setLine(on ? { left: on.offsetLeft, width: on.offsetWidth } : undefined);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(nav);
    return () => watch.disconnect();
  }, [path, guest, counts]);
  useEffect(() => {
    const take = (e: Event) => setCounts((old) => ({ ...old, ...(e as CustomEvent<object>).detail }));
    addEventListener("fusio-counts", take);
    return () => removeEventListener("fusio-counts", take);
  }, []);

  // Visitors do not see screens that need an account.
  const shown = (side === "business" ? businessGroups(kind) : groups[side]).filter((g) => !(guest && side === "creator" && g.title === "Me"));
  const current = activeHref(path, shown.flatMap((g) => g.items));
  const bar = pill[side].map((x) => (guest && x.href === "/profile" ? { ...x, href: "/login" } : x));
  const barOn = activeHref(path, bar);
  const badge = (href: string) => (href === "/my-campaigns" ? counts?.action : href === "/saved" ? counts?.saved : href === "/admin" ? counts?.adminQueue : 0) || 0;
  const link = ({ href, label, icon: Icon }: Item) => (
    <Link key={href} href={href} aria-current={current === href ? "page" : undefined} onClick={() => setSheet(undefined)}>
      <Icon size={21} aria-hidden />{label}{badge(href) > 0 && <b aria-label={`${badge(href)} waiting`}>{badge(href)}</b>}
    </Link>
  );
  const nav = shown.map((g) => <section key={g.title} aria-label={g.title}><p className="fl-group" aria-hidden>{g.title}</p>{g.items.map(link)}</section>);
  // Creators and visitors get the landing page's top header on desktop. Other sides keep the sidebar.
  const up = side === "creator";
  const top: [href: string, label: string][] = guest
    ? visitorLinks
    : [["/home", "Home"], ["/discover", "Discover"], ["/my-campaigns", "My campaigns"], ["/circles", "Circles"]];
  // The account menu holds every screen. A link already on screen is hidden there: bottom bar and bell on a phone, header or sidebar on desktop.
  const menuItems = shown.flatMap((g) => g.items);
  const onPhone = new Set(bar.map((x) => x.href));
  const menu = shown.map((g) => {
    const items = g.items.filter((x) => !x.href.endsWith("/notifications"));
    return !!items.length && <section key={g.title} aria-label={g.title}><p className="fl-group" aria-hidden>{g.title}</p>{items.map(({ href, label, icon: Icon }) => (
      <Link key={href} href={href} aria-current={current === href ? "page" : undefined} className={[onPhone.has(href) && "fl-on-bar", (side !== "creator" || top.some(([h]) => h === href)) && "fl-on-top"].filter(Boolean).join(" ") || undefined}>
        <Icon size={21} aria-hidden />{label}{badge(href) > 0 && <b>{badge(href)}</b>}<CaretRight className="fl-next" size={16} aria-hidden />
      </Link>
    ))}</section>;
  });
  const tab = ({ href, label, icon: Icon }: Item) => <Link key={href} href={href} aria-current={barOn === href ? "page" : undefined}><Icon size={22} aria-hidden /><span>{label}</span></Link>;
  const add = side === "business" ? businessActions(kind) : actions[guest ? "guest" : "creator"];

  return (
    <div className={up ? "shell fl fl-up" : "shell fl"}>
      <a className="fl-skip" href="#content">Skip to content</a>
      <aside className="fl-side"><Logo /><nav aria-label="Main">{nav}</nav></aside>
      <header className="fl-top">
        <div className="fl-phone">
          <Logo />
        </div>
        {up && (
          <div className="fl-brand">
            <Logo href={guest ? "/" : "/home"} />
          </div>
        )}
        {up && (
          <nav ref={links} className="fl-links" aria-label="Main">
            {top.map(([href, label]) => <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}{badge(href) > 0 && <b>{badge(href)}</b>}</Link>)}
            {line && <i aria-hidden style={line} />}
          </nav>
        )}
        <div className="fl-wide fl-find"><TopSearch /></div>
        <span className="fl-gap" />
        <Bell />
        <Account menu={menu} listed={menuItems.map((x) => x.href)} />
        {guest && side === "creator" && <Link className="fl-join" href="/signup">Get started</Link>}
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
