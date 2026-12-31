"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CaretRight, MenuIcon, Search, Skeleton, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { Bell } from "./bell";
import { useGuest } from "../../app/(app)/load";
import { TopSearch, type SearchScope } from "./search";
import { Account } from "./account";
import { Logo } from "../../app/logo";
import { activeHref, businessGroups, businessHeaderNav, groups, headerNav, isPrModePath, pill, prGroups, sideOf, visitorLinks, type BusinessKind, type Item } from "./nav";
import { api } from "../../lib/api";
import { usePrMode } from "../pr-role/api";
import "./shell.css";
import "./mobile.css";
import "./cards.css";

const membersOnPhone = /^\/(home|discover|campaigns|circles|communities|saved)(\/|$)/;

function PhoneGate() {
  const path = usePathname();
  // Signing in from a shared campaign link returns to that campaign.
  const next = path.startsWith("/campaigns/") ? `?next=${path}` : "";
  return (
    <section className="card col gate">
      <h1>Join Fusio to continue</h1>
      <p>Tell us who you are first. It takes a minute, and then campaigns and circles open up.</p>
      <Link className="btn btn-primary" href={`/signup${next}`}>Create account</Link>
      <Link className="btn btn-outline" href={`/login${next}`}>Log in</Link>
    </section>
  );
}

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


/** Option A Glass Grid, every role: full-width glass bar (72px desktop / 60px mobile),
 *  locked inner grid, logo + role chip, four nav items at a fixed x, always-on scoped
 *  search, ghost Log in, exactly one dark CTA, Creator|PR toggle, bell, avatar.
 *  Brand/agency/admin keep a rail below the header; signed-in phones get a floating five-tab bar. */
export function Shell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const guest = useGuest();
  const side = sideOf(path);
  const [sheet, setSheet] = useState<"add" | "search">();
  const [counts, setCounts] = useState<{ action?: number; saved?: number; adminQueue?: number; adminChecks?: number; adminReports?: number; prRequests?: number; applicants?: number; unread?: number; photo?: string | null; adminTab?: string }>();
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

  // The bottom bar slides away on scroll down and returns on scroll up, or at either end of the page.
  const [away, setAway] = useState(false);
  useEffect(() => {
    setAway(false);
    let last = scrollY;
    const onScroll = () => {
      const y = Math.max(0, scrollY), end = document.documentElement.scrollHeight - innerHeight;
      if (Math.abs(y - last) <= 6 && y > 8) return;
      setAway(y > 8 && y < end - 8 && y > last);
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [path]);

  // On a phone, visitors give their details before browsing.
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const q = matchMedia("(max-width: 767px)");
    const set = () => setPhone(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);
  const locked = phone && guest !== false && membersOnPhone.test(path);

  const prMode = side === "creator" && !guest && pr.approved && (pr.mode === "pr" || isPrModePath(path));
  const hat = guest && side === "creator" ? "guest" : side === "business" ? "business" : side === "admin" ? "admin" : prMode ? "pr" : "creator";
  const rail = side === "business" || side === "admin";
  const chip = hat === "business" ? (kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : "Brand / Agency")
    : hat === "admin" ? "Admin" : hat === "creator" ? "Creator" : hat === "pr" ? "PR mode" : /^\/pr(\/|$)/.test(path) ? "PR sheet" : undefined;
  const scope: SearchScope = hat === "pr" ? { action: "/pr-mode/shortlists", label: "Search circles and shortlists", placeholder: "Search shortlists" }
    : hat === "admin" ? { action: "/admin/lists", label: "Search users and campaigns", placeholder: "Search users" }
    : hat === "business" && kind === "agency" ? { action: "/agency/team", label: "Search campaigns and clients", placeholder: "Search clients" }
    : hat === "business" ? { action: "/agency/applicants", label: "Search campaigns and applicants", placeholder: "Search applicants" }
    : { action: "/discover", label: "Search campaigns and circles", placeholder: "Search campaigns" };
  const cta = guest ? undefined
    : hat === "business" ? { href: "/agency/new", label: "+ New campaign", short: "+ New" }
    : hat === "pr" ? { href: "/pr-mode/new-campaign", label: "+ Post in a circle", short: "+ Post" } : undefined;
  const logoHref = hat === "guest" ? "/" : hat === "pr" ? "/pr-mode" : hat === "business" ? "/agency" : hat === "admin" ? "/admin" : "/home";

  const shown = (side === "business" ? businessGroups(kind) : side === "admin" ? groups.admin : prMode ? prGroups : groups.creator)
    .map((g) => ({ ...g, items: g.items.filter((x) => !(guest && (g.title === "Me" || x.href === "/consents"))) }))
    .filter((g) => g.items.length);
  const topItems: readonly Item[] = hat === "pr" ? headerNav.pr : hat === "creator" ? headerNav.creator : hat === "admin" ? headerNav.admin : hat === "business" ? businessHeaderNav(kind) : [];
  // Admin queues are tabs of one page; the open tab picks the highlighted link.
  const at = path === "/admin" && counts?.adminTab && counts.adminTab !== "overview" ? `/admin?tab=${counts.adminTab}` : path;
  const current = activeHref(at, [...shown.flatMap((g) => g.items), ...topItems]);
  const bar: readonly Item[] = guest === false && hat !== "guest" ? pill[hat] : [];
  const barOn = activeHref(at, bar);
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
  const tab = ({ href, label, icon: Icon }: Item, n: number) => {
    const on = barOn === href;
    if (href === "#search") return (
      <button key={href} type="button" aria-haspopup="dialog" onClick={() => setSheet("search")}>
        <span className="fl-tab-icon"><Icon size={24} aria-hidden /></span>
        <span>{label}</span>
      </button>
    );
    const photo = n === bar.length - 1 ? counts?.photo : undefined;
    return (
      <Link key={href} href={href} aria-label={badge(href) > 0 ? `${label}, ${badge(href)} waiting` : label} aria-current={on ? "page" : undefined}
        onClick={(e) => { if (at !== href) return; e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
        <span className="fl-tab-icon">{photo ? <img src={photo} alt="" /> : <Icon size={24} weight={on ? "fill" : "regular"} style={on ? { fill: "url(#fl-nav-grad)" } : undefined} aria-hidden />}{badge(href) > 0 && <b>{badgeText(href)}</b>}</span>
        <span>{label}</span>
      </Link>
    );
  };
  const mainAction = hat === "business" ? ["/agency/new", "New campaign"] : hat === "pr" ? ["/pr-mode/new-campaign", "Post in a circle"] : hat === "creator" ? ["/discover", "Find a campaign"] : undefined;
  const wear = (mode: "creator" | "pr") => { pr.setMode(mode); router.push(mode === "pr" ? "/pr-mode" : "/home"); };

  return (
    <div className={`${rail ? "shell fl fl-rail" : "shell fl fl-up"} fl-hat-${hat}${["/profile", "/agency/me", "/admin/options"].includes(path) ? " fl-no-foot" : ""}`}>
      <a className="fl-skip" href="#content">Skip to content</a>
      <header className={`fl-top fl-hat-${hat}`}>
        <div className="fl-inner">
          <div className="fl-logo-zone">
            <Logo href={logoHref} />
            {chip && <span className="fl-chip">{chip}</span>}
          </div>
          {rail ? <span className="fl-links" aria-hidden /> : hat === "guest" ? (
            <nav className="fl-links" aria-label="Main">
              {visitorLinks.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
            </nav>
          ) : (
            <nav className="fl-links" aria-label="Main">
              {topItems.map(({ href, label }) => <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>{label}{badge(href) > 0 && <b aria-label={`${badge(href)} waiting`}>{badgeText(href)}</b>}</Link>)}
            </nav>
          )}
<div className="fl-find"><TopSearch scope={scope} /></div>
          <div className="fl-actions-zone">
            {pr.approved && side === "creator" && !guest && (
              <div className="fl-toggle" role="group" aria-label="Creator or PR mode">
                <button type="button" aria-pressed={!prMode} className={!prMode ? "on" : undefined} onClick={() => wear("creator")}>Creator</button>
                <button type="button" aria-pressed={prMode} className={prMode ? "on" : undefined} onClick={() => wear("pr")}>PR</button>
              </div>
            )}
            {(
              <Panel open={sheet === "search"} onOpen={(v) => setSheet(v ? "search" : undefined)} triggerClass="fl-iconbtn fl-search-btn" label={scope.label} title={scope.label} trigger={<Search size={20} aria-hidden />}>
                <TopSearch scope={scope} autoFocus />
              </Panel>
            )}
            {cta && <Link className="fl-cta" href={cta.href} aria-label={cta.label}><span className="fl-cta-full" aria-hidden>{cta.label}</span><span className="fl-cta-short" aria-hidden>{cta.short}</span></Link>}
            {!guest && <Bell />}
            <Account cta={mainAction && <Link className="btn btn-primary fl-menu-cta" href={mainAction[0]!}>{mainAction[1]}</Link>} menu={<><div className="fl-phone-only"><TopSearch scope={scope} /></div>{pr.approved && side === "creator" && !guest && (
              <div className="fl-toggle-row fl-phone-only"><div className="fl-toggle" role="group" aria-label="Creator or PR mode">
                <button type="button" aria-pressed={!prMode} className={!prMode ? "on" : undefined} onClick={() => wear("creator")}>Creator</button>
                <button type="button" aria-pressed={prMode} className={prMode ? "on" : undefined} onClick={() => wear("pr")}>PR</button>
              </div></div>
            )}{menu}</>} listed={shown.flatMap((g) => g.items.map((x) => x.href))} />
            {hat !== "guest" && <button type="button" className="fl-menu-btn" aria-label={counts?.unread ? `Menu, ${counts.unread} unread notifications` : "Menu"} aria-haspopup="dialog" onClick={() => dispatchEvent(new Event("fusio-account"))}><MenuIcon size={24} aria-hidden />{!!counts?.unread && <b aria-hidden>{counts.unread > 9 ? "9+" : counts.unread}</b>}</button>}
            {guest && hat !== "admin" && <Link className="fl-cta" href="/signup">Join Fusio</Link>}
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
      <main id="content" tabIndex={-1}>{locked ? (guest ? <PhoneGate /> : <Skeleton />) : <>{children}{footer}</>}</main>
      {bar.length > 0 && (
      <nav className={away ? "fl-pill fl-away" : "fl-pill"} aria-label="Main">
        <svg width="0" height="0" aria-hidden="true" focusable="false"><linearGradient id="fl-nav-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="256" y2="256"><stop offset="0" style={{ stopColor: "color-mix(in srgb,var(--primary) 55%,var(--border-strong))" }} /><stop offset="1" style={{ stopColor: "var(--primary)" }} /></linearGradient></svg>
        {bar.map(tab)}
      </nav>
      )}
    </div>
  );
}
