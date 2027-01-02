"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Search, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { Bell } from "./bell";
import { useGuest } from "../../app/(app)/load";
import { TopSearch, type SearchScope } from "./search";
import { Account } from "./account";
import { Logo } from "../../app/logo";
import { MORE, activeHref, groupsFor, headerLinks, isPrModePath, logoHref, primaryAction, sideOf, tabs, type BusinessKind, type Hat, type Item } from "./nav";
import { api } from "../../lib/api";
import { usePrMode } from "../pr-role/api";
import "./shell.css";

/** Screens pushed on top of a tab: no tab bar, they carry their own sticky action. */
const pushed = /^\/(campaigns\/[^/]+|agency\/new|agency\/creators\/|agency\/pr\/|pr-mode\/(new-campaign|new-shortlist|request)|profile\/invoices\/[^/]+|onboarding|welcome)(\/|$)/;

type Counts = { action?: number; saved?: number; adminQueue?: number; adminChecks?: number; adminReports?: number; prRequests?: number; applicants?: number; unread?: number; adminTab?: string };

function scopeFor(hat: Hat, kind: BusinessKind): SearchScope {
  if (hat === "pr") return { action: "/pr-mode/shortlists", label: "Search shortlists", placeholder: "Search shortlists" };
  if (hat === "admin") return { action: "/admin/lists", label: "Search users and campaigns", placeholder: "Search users" };
  if (hat === "business" && kind === "agency") return { action: "/agency/team", label: "Search clients", placeholder: "Search clients" };
  if (hat === "business") return { action: "/agency/applicants", label: "Search applicants", placeholder: "Search applicants" };
  return { action: "/discover", label: "Search campaigns", placeholder: "Search campaigns" };
}

/** Creator or PR: shown only to approved PR users. */
function ModeSwitch({ on, wear }: { on: boolean; wear: (m: "creator" | "pr") => void }) {
  return (
    <div className="seg mode-switch" role="group" aria-label="Creator or PR mode">
      <button type="button" aria-pressed={!on} onClick={() => wear("creator")}>Creator</button>
      <button type="button" aria-pressed={on} onClick={() => wear("pr")}>PR</button>
    </div>
  );
}

export function Shell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const guest = useGuest();
  const side = sideOf(path);
  const [kind, setKind] = useState<BusinessKind>();
  const [counts, setCounts] = useState<Counts>();
  const [searchOpen, setSearchOpen] = useState(false);
  const pr = usePrMode(side === "creator" && guest === false);

  useEffect(() => { if (side === "business") api<{ agencies: { kind?: string }[] }>("agency", "/me").then((me) => setKind(me.agencies[0]?.kind === "brand" ? "brand" : me.agencies[0]?.kind === "agency" ? "agency" : undefined), () => {}); }, [side]);
  useEffect(() => setSearchOpen(false), [path]);
  // Opening a PR screen switches to PR mode, once. Running this on every change would undo the Creator button before the page has moved.
  const { approved, setMode } = pr;
  useEffect(() => { if (approved && isPrModePath(path)) setMode("pr"); }, [approved, setMode, path]);
  useEffect(() => {
    const take = (e: Event) => setCounts((old) => ({ ...old, ...(e as CustomEvent<object>).detail }));
    addEventListener("fusio-counts", take);
    return () => removeEventListener("fusio-counts", take);
  }, []);

  // The tab bar slides away while scrolling down and returns on the way up.
  const [away, setAway] = useState(false);
  useEffect(() => {
    setAway(false);
    let last = scrollY;
    const onScroll = () => {
      const y = Math.max(0, scrollY), end = document.documentElement.scrollHeight - innerHeight;
      if (Math.abs(y - last) <= 6 && y > 8) return;
      setAway(y > 80 && y < end - 8 && y > last);
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [path]);

  const prMode = side === "creator" && !guest && pr.approved && (pr.mode === "pr" || isPrModePath(path));
  const hat: Hat = side === "business" ? "business" : side === "admin" ? "admin" : guest ? "guest" : prMode ? "pr" : "creator";
  const rail = hat === "business" || hat === "admin";
  const groups = groupsFor(hat, kind).map((g) => ({ ...g, items: g.items.filter((x) => !(guest && x.href === "/consents")) })).filter((g) => g.items.length);
  const top = headerLinks(hat);
  const bar = guest === false ? tabs(hat) : [];
  const at = path === "/admin" && counts?.adminTab && counts.adminTab !== "overview" ? `/admin?tab=${counts.adminTab}` : path;
  const current = activeHref(at, [...groups.flatMap((g) => g.items), ...top]);
  const barOn = activeHref(at, bar);
  const action = primaryAction(hat);
  const scope = scopeFor(hat, kind);
  const chip = hat === "business" ? (kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : undefined) : hat === "admin" ? "Admin" : hat === "pr" ? "PR mode" : undefined;
  const wear = (mode: "creator" | "pr") => { pr.setMode(mode); router.push(mode === "pr" ? "/pr-mode" : "/home"); };

  const count = (href: string) => (href === "/my-campaigns" ? counts?.action : href === "/saved" ? counts?.saved
    : href === "/admin" ? counts?.adminQueue : href === "/admin?tab=checks" ? counts?.adminChecks : href === "/admin?tab=reports" ? counts?.adminReports : href === "/admin?tab=pr" ? counts?.prRequests
    : href === "/agency/applicants" ? counts?.applicants : 0) || 0;
  const countText = (n: number) => (n > 9 ? "9+" : String(n));

  const sideLink = ({ href, label, icon: Icon }: Item) => (
    <Link key={href} href={href} className="nav-row" aria-current={current === href ? "page" : undefined}>
      <Icon size={20} aria-hidden /><span>{label}</span>{count(href) > 0 && <em aria-label={`${count(href)} waiting`}>{countText(count(href))}</em>}
    </Link>
  );
  const menu = groups.map((g, gi) => (
    <section key={g.title || gi} className="list" aria-label={g.title || "Main"}>
      {g.title && <p className="list-title">{g.title}</p>}
      {g.items.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className="list-row" aria-current={current === href ? "page" : undefined}>
          <Icon size={22} aria-hidden /><span className="list-main"><b>{label}</b></span>
          <span className="list-end">{count(href) > 0 && <span className="badge b-plum">{countText(count(href))}</span>}</span>
        </Link>
      ))}
    </section>
  ));

  const tab = ({ href, label, icon: Icon }: Item, index: number) => {
    const centre = index === 2;
    const on = barOn === href;
    const inner = <>
      <span className="tab-icon"><Icon size={centre && (hat === "business") ? 24 : 22} weight={on ? "fill" : "regular"} aria-hidden />{count(href) > 0 && <b aria-hidden>{countText(count(href))}</b>}</span>
      <span className="tab-label">{label}</span>
    </>;
    if (href === MORE) return <button key={href} type="button" className="tab" aria-haspopup="dialog" onClick={() => dispatchEvent(new Event("fusio-account"))}>{inner}</button>;
    return (
      <Link key={href} href={href} className={centre && hat === "business" ? "tab tab-make" : "tab"} aria-current={on ? "page" : undefined}
        aria-label={count(href) > 0 ? `${label}, ${count(href)} waiting` : undefined}
        onClick={(e) => { if (at !== href) return; e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
        {inner}
      </Link>
    );
  };

  const showBar = bar.length > 0 && !pushed.test(path);
  const className = ["app", rail ? "app-rail" : "app-top", showBar && "has-tabbar", `hat-${hat}`].filter(Boolean).join(" ");

  return (
    <div className={className}>
      <a className="skip" href="#content">Skip to content</a>

      {rail && (
        <aside className="rail" aria-label="Sidebar">
          <div className="rail-head"><Logo href={logoHref(hat)} />{chip && <span className="badge b-neutral">{chip}</span>}</div>
          <nav className="rail-nav" aria-label="Main">
            {groups.map((g, gi) => <div key={g.title || gi} className="rail-group">{g.title && <p>{g.title}</p>}{g.items.map(sideLink)}</div>)}
          </nav>
        </aside>
      )}

      <header className="topbar">
        <div className="topbar-in">
          <div className="topbar-start">
            {!rail && <Logo href={logoHref(hat)} />}
            {rail && <span className="topbar-logo-phone"><Logo href={logoHref(hat)} /></span>}
            {!rail && chip && <span className="badge b-plum pr-chip">{chip}</span>}
          </div>
          {!rail && top.length > 0 && (
            <nav className="topbar-links" aria-label="Main">
              {top.map(({ href, label }) => <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}{count(href) > 0 && <em>{countText(count(href))}</em>}</Link>)}
            </nav>
          )}
          <div className="topbar-end">
            {hat !== "guest" && <div className="topbar-search"><TopSearch scope={scope} /></div>}
            {hat !== "guest" && (
              <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
                <SheetTrigger className="icon-btn phone-only" aria-label={scope.label}><Search size={20} aria-hidden /></SheetTrigger>
                <SheetContent>
                  <div className="sheet-head"><SheetTitle>{scope.label}</SheetTitle><SheetClose className="icon-btn" aria-label="Close"><X size={20} aria-hidden /></SheetClose></div>
                  <TopSearch scope={scope} autoFocus />
                </SheetContent>
              </Sheet>
            )}
            {pr.approved && side === "creator" && !guest && <span className="desk-only"><ModeSwitch on={prMode} wear={wear} /></span>}
            {action && hat !== "guest" && <Link className="btn btn-primary btn-sm desk-only" href={action[0]}>{action[1]}</Link>}
            {hat === "guest" && <>
              <Link className="btn btn-ghost btn-sm" href="/login">Log in</Link>
              {/* A plain anchor on the home page, so the sign-in panel can highlight itself. */}
              {path === "/" ? <a className="btn btn-primary btn-sm" href="#join">Join Fusio</a> : <Link className="btn btn-primary btn-sm" href="/signup">Join Fusio</Link>}
            </>}
            {hat !== "guest" && guest === false && <Bell />}
            {hat !== "guest" && (
              <Account listed={groups.flatMap((g) => g.items.map((x) => x.href))}
                top={pr.approved && side === "creator" ? <ModeSwitch on={prMode} wear={wear} /> : undefined}
                cta={action && <Link className="btn btn-primary btn-block" href={action[0]}>{action[1]}</Link>}
                menu={menu} />
            )}
          </div>
        </div>
      </header>

      <main id="content" tabIndex={-1}>{children}{footer}</main>

      {showBar && (
        <nav className={away ? "tabbar away" : "tabbar"} aria-label="Main">
          {bar.map(tab)}
        </nav>
      )}
    </div>
  );
}
