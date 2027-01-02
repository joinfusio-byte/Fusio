"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BellIcon, Bookmark, Buildings, ClipboardList, Select, Send, ShieldCheck, SignOut, UserRound, UsersRound, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { api, devUser, users, type Me } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";
import { usePrMode, type PrStatus } from "../pr-role/api";

type Menu = { menu: ReactNode; listed: string[]; cta?: ReactNode; top?: ReactNode };
const icons: Record<string, typeof UserRound> = { "/agency/me": Buildings, "/agency/team": UsersRound, "/agency/notifications": BellIcon, "/pr": ClipboardList, "/profile": UserRound, "/saved": Bookmark, "/deliverables": Send, "/notifications": BellIcon, "/agency": Buildings, "/pr-mode/request": ShieldCheck, "/pr-mode/shortlists": ClipboardList, "/consents": ShieldCheck };

export function Account(props: Menu) {
  return supabase ? <AccountMenu {...props} /> : <Picker {...props} />;
}

type Links = readonly (readonly [href: string, label: string])[];

/** The PR entry: request, pending, or the way in. */
const prLink = (status: PrStatus | undefined): Links =>
  status?.status === "approved" ? [["/pr-mode", "PR mode"]]
    : status?.status === "pending" ? [["/pr-mode/request", "PR role: waiting for approval"]]
    : status ? [["/pr-mode/request", "Request the PR role"]]
    : [];

function useOpenEvent(path: string) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    addEventListener("fusio-account", show);
    return () => removeEventListener("fusio-account", show);
  }, []);
  useEffect(() => setOpen(false), [path]);
  return [open, setOpen] as const;
}

function Extra({ links }: { links: Links }) {
  if (!links.length) return null;
  return (
    <section className="list" aria-label="More">
      <p className="list-title">More</p>
      {links.map(([href, label]) => { const Icon = icons[href] ?? UserRound; return <Link key={href} href={href} className="list-row"><Icon size={22} aria-hidden /><span className="list-main"><b>{label}</b></span></Link>; })}
    </section>
  );
}

function AccountMenu({ menu, listed, cta, top }: Menu) {
  const path = usePathname();
  const [open, setOpen] = useOpenEvent(path);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>();
  const [photo, setPhoto] = useState<string | null>(null);
  const [invited, setInvited] = useState(false);
  const [kind, setKind] = useState<string>();
  const [name, setName] = useState<string>();
  const agency = /^\/agency(\/|$)/.test(path);
  const creator = !agency && !admin;
  const pr = usePrMode(creator && !!email);
  useEffect(() => {
    if (email && !admin) api<Me & { pr?: boolean; agencies?: { kind?: string }[] }>("creator", "/me").then((me) => { setKind(me.agencies?.[0]?.kind); setName(me.name); setPhoto(me.creatorProfile?.photoUrl ?? null); setInvited(!!me.pr); }, () => setName(""));
  }, [email, admin]);
  useEffect(() => {
    const side = onAdmin();
    setAdmin(side);
    const { data } = authFor(side)!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, [path]);
  if (email === undefined) return <span className="avatar-btn wait" aria-hidden />;
  if (!email) return <Link className="btn btn-primary btn-sm" href={admin ? "/admin/login?next=/admin" : agency ? "/login?as=agency" : "/login"}>Log in</Link>;
  const links: Links = admin ? []
    : agency ? [["/agency/notifications", "Notifications"]]
    : [["/notifications", "Notifications"], ...prLink(pr.status), ...(invited ? [["/pr", "Agency-invited sheets"] as const] : [])];
  const extra = links.filter(([href]) => !listed.includes(href));
  const shown = (admin ? email : name?.trim() || email) ?? "";
  const role = admin ? "Admin" : agency ? (kind === "brand" ? "Brand" : kind === "agency" ? "Agency" : "Business") : pr.approved ? "Creator · PR" : "Creator";
  const signOut = () => turnOff(admin ? "admin" : "creator").catch(() => {}).then(() => authFor(admin)!.auth.signOut(admin ? { scope: "local" } : undefined)).then(() => location.assign(admin ? "/admin/login?next=/admin" : "/login"));
  const face = photo && creator ? <img src={photo} alt="" /> : <b aria-hidden>{shown[0]?.toUpperCase()}</b>;
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="avatar-btn" aria-label="Account and menu">{face}</SheetTrigger>
      <SheetContent className="account-sheet">
        <div className="sheet-head"><SheetTitle>Menu</SheetTitle><SheetClose className="icon-btn" aria-label="Close"><X size={20} aria-hidden /></SheetClose></div>
        <div className="account-card">
          <span className="avatar lg">{face}</span>
          <div><b>{shown}</b><span>{role}</span></div>
          {creator && !listed.includes("/profile") && <Link className="btn btn-secondary btn-sm" href="/profile">Profile</Link>}
          {agency && !listed.includes("/agency/me") && <Link className="btn btn-secondary btn-sm" href="/agency/me">Profile</Link>}
        </div>
        {top}
        <nav className="account-nav" aria-label="All screens" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          {menu}
          <Extra links={extra} />
        </nav>
        {cta}
        <button type="button" className="btn btn-ghost btn-block" onClick={() => void signOut()}><SignOut size={20} aria-hidden />Sign out</button>
      </SheetContent>
    </Sheet>
  );
}

/** Stand-in login picker, for local testing without Supabase. */
function Picker({ menu, listed, cta, top }: Menu) {
  const path = usePathname();
  const side = path.startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  const [open, setOpen] = useOpenEvent(path);
  const pr = usePrMode(side === "creator");
  useEffect(() => setName(devUser(side)), [side]);
  const extra = side === "creator" ? prLink(pr.status).filter(([href]) => !listed.includes(href)) : [];
  return (<>
    <div className="who-pick desk-only"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="avatar-btn" aria-label="Account and menu"><b aria-hidden>{name[0]?.toUpperCase() ?? "?"}</b></SheetTrigger>
      <SheetContent className="account-sheet">
        <div className="sheet-head"><SheetTitle>Menu</SheetTitle><SheetClose className="icon-btn" aria-label="Close"><X size={20} aria-hidden /></SheetClose></div>
        <div className="account-card"><span className="avatar lg"><b>{name[0]?.toUpperCase() ?? "?"}</b></span><div><b>{name || "Test user"}</b><span>Local test account</span></div></div>
        <div className="phone-only"><Select key={`p-${name}`} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>
        {top}
        <nav className="account-nav" aria-label="All screens" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          {menu}
          <Extra links={extra} />
        </nav>
        {cta}
      </SheetContent>
    </Sheet>
  </>);
}
