"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CaretRight, Plus, Search, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { Bell } from "./bell";
import { useGuest } from "../../app/(app)/load";
import { TopSearch, type SearchScope } from "./search";
import { Account } from "./account";
import { Logo } from "../../app/logo";
import { actions, activeHref, businessActions, businessGroups, businessHeaderNav, groups, headerNav, isPrModePath, pill, prGroups, sideOf, visitorLinks, type BusinessKind, type Item } from "./nav";
import { api } from "../../lib/api";
import { usePrMode } from "../pr-role/api";
import "./shell.css";

function Panel({ open, onOpen, trigger, triggerClass, label, title, children }: { open: boolean; onOpen: (v: boolean) => void; trigger: ReactNode; triggerClass: string; label: string; title: string; children: ReactNode }) {
  return (
    <Sheet open={open} onOpenChange={onOpen}>
      <SheetTrigger className={triggerClass} aria-label={label}>{trigger}</SheetTrigger>
      <SheetContent className="fl-sheet">
        <div className="fl-head"><SheetTitle>{title}</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X size={20} aria-hidden /></SheetClose></div>
        {children}
      </SheetContent>
    </Sheet>
  );
}

const AUTH_PATH = /^\/(login|signup|forgot|reset|welcome|join|onboarding|admin\/login)(\/|$)/;

/** Option A Glass Grid, every role: full-width glass bar (72px desktop / 60px mobile),
 *  locked inner grid, logo + role chip, four nav items at a fixed x, always-on scoped
 *  search, ghost Log in, exactly one dark CTA, Creator|PR toggle, bell, avatar.
 *  Brand/agency/admin keep a rail below the header; phones get 4 tabs + centre +. */
export function Shell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const guest = useGuest();
  const side = sideOf(path);
  const [sheet, setSheet] = useState<"add" | "search">();
  const [counts, setCounts] = useState<{ action?: number; saved?: number; adminQueue?: number; adminChecks?: number; adminReports?: number; prRequests?: number; applicants?: number }>();
  const [kind, setKind] = useState<BusinessKind>();
  const pr = usePrMode(side === "creator" && guest === false);
  // Brand and agency share /agency routes; the kind decides the chip and rail. Generic until it loads.
  useEffect(() => { if (side === "business") api<{ agencies: { kind?: string }[] }>("agency", "/me").then((me) => setKind(me.agencies[0]?.kind === "brand" ? "brand" : me.agencies[0]?.kind === "agency" ? "agency" : undefined), () => {}); }, [side]);
  useEffect(() => setSheet(undefined), [path]);
  // A deep link into PR mode wears the PR hat, so the header never disagrees with the page.
  useEffect(() => { if (pr.approved && isPrModePath(path) && pr.mode !== "pr") pr.setMode("pr"); }, [pr, path]);
  useEffect(() => {
    const take = (e: Event) => setCounts((old) => ({ ...old, ...(e as CustomEvent<object>).detail }));
    addEventListener("fusio-counts", take);
    return () => removeEventListener("fusio-counts", take);
  }, []);

  const prMode = side === "creator" && !guest && pr.approved && (pr.mode === "pr" || isPrModePath(path));
  const hat = guest && side === "creator" ? "guest" : side === "business" ? "business" : side === "admin" ? "admin" : prMode ? "pr" : "creator";
  const rail = side === "business" || side === "admin";
  const chip = hat === "business" ? (kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : undefined)
    : hat === "admin" ? "Admin" : hat === "creator" ? "Creator" : undefined;
  const scope: SearchScope = hat === "pr" ? { action: "/pr-mode/shortlists", label: "Search circles and shortlists", placeholder: "Search circles, shortlists…" }
    : hat === "admin" ? { action: "/admin/lists", label: "Search users and campaigns", placeholder: "Search users, campaigns…" }
    : hat === "business" && kind === "agency" ? { action: "/agency/team", label: "Search campaigns and clients", placeholder: "Search campaigns, clients…" }
    : hat === "business" ? { action: "/agency/applicants", label: "Search campaigns and applicants", placeholder: "Search campaigns, applicants…" }
    : { action: "/discover", label: "Search campaigns and circles", placeholder: "Search campaigns, circles…" };
  const cta = guest ? undefined
    : hat === "business" ? { href: "/agency/new", label: "+ New campaign", short: "+ New" }
    : hat === "pr" ? { href: "/pr-mode/new-campaign", label: "+ Post in a circle", short: "+ Post" } : undefined;
  const logoHref = hat === "guest" ? "/" : hat === "pr" ? "/pr-mode/shortlists" : hat === "business" ? "/agency" : hat === "admin" ? "/admin" : "/home";

  const shown = (side === "business" ? businessGroups(kind) : side === "admin" ? groups.admin : prMode ? prGroups : groups.creator)
    .map((g) => ({ ...g, items: g.items.filter((x) => !(guest && (g.title === "Me" || x.href === "/consents"))) }))
    .filter((g) => g.items.length);
  const topItems: readonly Item[] = hat === "pr" ? headerNav.pr : hat === "creator" ? headerNav.creator : hat === "admin" ? headerNav.admin : hat === "business" ? businessHeaderNav(kind) : [];
  const current = activeHref(path, [...shown.flatMap((g) => g.items), ...topItems]);
  const bar = pill[hat === "guest" ? "creator" : hat].map((x) => (guest && x.href === "/profile" ? { ...x, href: "/login" } : x));
  const barOn = activeHref(path, bar);
  const badge = (href: string) => (href === "/my-campaigns" ? counts?.action : href === "/saved" ? counts?.saved
    : href === "/admin" ? counts?.adminQueue : href === "/admin?tab=checks" ? counts?.adminChecks : href === "/admin?tab=reports" ? counts?.adminReports : href === "/admin?tab=pr" ? counts?.prRequests
    : href === "/agency/applicants" ? counts?.applicants : 0) || 0;
  const badgeText = (href: string) => (badge(href) > 9 ? "9+" : badge(href));
  const link = ({ href, label, icon: Icon }: Item) => (
    <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>
      <Icon size={20} aria-hidden />{label}{badge(href) > 0 && <b aria-label={`${badge(href)} waiting`}>{badgeText(href)}</b>}
    </Link>
  );
  const nav = shown.map((g) => <section key={g.title} aria-label={g.title}><p className="fl-group" aria-hidden>{g.title}</p>{g.items.map(link)}</section>);
  // The account menu holds every screen. A link already on screen is hidden there:
  // bottom bar on a phone, header nav or rail on desktop.
  const onPhone = new Set(bar.map((x) => x.href));
  const onTop = new Set(rail ? shown.flatMap((g) => g.items.map((x) => x.href)) : topItems.map((x) => x.href));
  const menu = shown.map((g) => (
    <section key={g.title} aria-label={g.title}><p className="fl-group" aria-hidden>{g.title}</p>{g.items.map(({ href, label, icon: Icon }) => (
      <Link key={href} href={href} aria-current={current === href ? "page" : undefined} className={[onPhone.has(href) && "fl-on-bar", onTop.has(href) && "fl-on-top"].filter(Boolean).join(" ") || undefined}>
        <Icon size={20} aria-hidden />{label}{badge(href) > 0 && <b>{badgeText(href)}</b>}<CaretRight className="fl-next" size={20} aria-hidden />
      </Link>
    ))}</section>
  ));
  const tab = ({ href, label, icon: Icon }: Item) => <Link key={href} href={href} aria-current={barOn === href ? "page" : undefined}><Icon size={20} aria-hidden /><span>{label}</span></Link>;
  const add = hat === "business" ? businessActions(kind) : actions[hat];
  const wear = (mode: "creator" | "pr") => { pr.setMode(mode); router.push(mode === "pr" ? "/pr-mode/shortlists" : "/home"); };

  return (
    <div className={`${rail ? "shell fl fl-rail" : "shell fl fl-up"} fl-hat-${hat}`}>
      <a className="fl-skip" href="#content">Skip to content</a>
      <header className={`fl-top fl-hat-${hat}`}>
        <div className="fl-inner">
          <div className="fl-logo-zone">
            <Logo href={logoHref} />
            {chip && <span className="fl-chip">{chip}</span>}
          </div>
          {hat === "guest" ? (
            <nav className="fl-links" aria-label="Main">
              {visitorLinks.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
            </nav>
          ) : (
            <nav className="fl-links" aria-label="Main">
              {topItems.map(({ href, label }) => <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}{badge(href) > 0 && <b aria-label={`${badge(href)} waiting`}>{badgeText(href)}</b>}</Link>)}
            </nav>
          )}
          {!AUTH_PATH.test(path) ? (
            <div className="fl-find"><TopSearch scope={scope} /></div>
          ) : <span className="fl-find" aria-hidden />}
          <div className="fl-actions-zone">
            {pr.approved && side === "creator" && !guest && (
              <div className="fl-toggle" role="group" aria-label="Creator or PR mode">
                <button type="button" aria-pressed={!prMode} className={!prMode ? "on" : undefined} onClick={() => wear("creator")}>Creator</button>
                <button type="button" aria-pressed={prMode} className={prMode ? "on" : undefined} onClick={() => wear("pr")}>PR</button>
              </div>
            )}
            {!AUTH_PATH.test(path) && (
              <Panel open={sheet === "search"} onOpen={(v) => setSheet(v ? "search" : undefined)} triggerClass="fl-iconbtn fl-search-btn" label={scope.label} title={scope.label} trigger={<Search size={20} aria-hidden />}>
                <TopSearch scope={scope} autoFocus />
              </Panel>
            )}
            {cta && <Link className="fl-cta" href={cta.href} aria-label={cta.label}><span className="fl-cta-full" aria-hidden>{cta.label}</span><span className="fl-cta-short" aria-hidden>{cta.short}</span></Link>}
            {!guest && <Bell />}
            <Account menu={menu} listed={shown.flatMap((g) => g.items.map((x) => x.href))} />
            {hat === "guest" && <Link className="fl-cta" href="/signup">Get started</Link>}
          </div>
        </div>
        {pr.approved && side === "creator" && !guest && (
          <div className="fl-toggle-row">
            <div className="fl-toggle" role="group" aria-label="Creator or PR mode">
              <button type="button" aria-pressed={!prMode} className={!prMode ? "on" : undefined} onClick={() => wear("creator")}>Creator</button>
              <button type="button" aria-pressed={prMode} className={prMode ? "on" : undefined} onClick={() => wear("pr")}>PR</button>
            </div>
          </div>
        )}
      </header>
      {rail && <aside className="fl-side"><nav aria-label="Main">{nav}</nav></aside>}
      <main id="content" tabIndex={-1}>{children}{footer}</main>
      <nav className="fl-pill" aria-label="Main">
        {bar.slice(0, 2).map(tab)}
        <Panel open={sheet === "add"} onOpen={(v) => setSheet(v ? "add" : undefined)} triggerClass="fl-centre" label="What do you want to do?" title="What do you want to do?" trigger={<Plus size={20} aria-hidden />}>
          <div className="fl-actions">{add.map(([href, label, hint]) => <Link key={href} href={href} onClick={() => setSheet(undefined)}><b>{label}</b><span>{hint}</span></Link>)}</div>
        </Panel>
        {bar.slice(2).map(tab)}
      </nav>
    </div>
  );
}
