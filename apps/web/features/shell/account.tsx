"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BellIcon, Bookmark, CaretRight, ClipboardList, LayoutDashboard, Select, Send, Storefront, UserRound, UsersRound, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { api, devUser, users, type Me } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";

type Menu = { menu: ReactNode; listed: string[] };
const icons: Record<string, typeof UserRound> = { "/admin": LayoutDashboard, "/agency/me": UserRound, "/agency/team": UsersRound, "/agency/notifications": BellIcon, "/pr": ClipboardList, "/profile": UserRound, "/saved": Bookmark, "/deliverables": Send, "/notifications": BellIcon, "/agency": Storefront };

export function Account(props: Menu) {
  return supabase ? <AccountMenu {...props} /> : <Picker {...props} />;
}

type Links = readonly (readonly [href: string, label: string])[];

/** A bottom sheet on a phone, a panel under the avatar on a wide screen. */
function AccountMenu({ menu, listed }: Menu) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>();
  const [photo, setPhoto] = useState<string | null>(null);
  const [isPr, setIsPr] = useState(false);
  const [kind, setKind] = useState<string>();
  const [name, setName] = useState<string>();
  const agency = /^\/agency(\/|$)/.test(path);
  const pr = /^\/pr(\/|$)/.test(path);
  const creator = !agency && !admin;
  useEffect(() => {
    if (email && !admin) api<Me & { pr?: boolean; agencies?: { kind?: string }[] }>("creator", "/me").then((me) => { setKind(me.agencies?.[0]?.kind); setName(me.name); setPhoto(me.creatorProfile?.photoUrl ?? null); setIsPr(!!me.pr); }, () => setName(""));
  }, [email, admin]);
  useEffect(() => {
    const side = onAdmin();
    setAdmin(side);
    const { data } = authFor(side)!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  if (email === undefined) return null;
  if (!email) return admin || agency
    ? <Link className="fl-join fl-signin" href={admin ? "/admin/login?next=/admin" : "/login?as=agency"}>Log in</Link>
    : <Link className="fl-login" href="/login">Log in</Link>;
  const links: Links = admin ? [["/admin", "Admin overview"]]
    : agency ? [["/agency/me", kind === "brand" ? "Brand profile" : kind === "agency" ? "Agency profile" : "Business profile"], ["/agency/team", "Team"], ["/agency/notifications", "Notifications"]]
    : pr ? [["/pr", "Your shortlists"]]
    : [["/profile", "Profile"], ["/saved", "Saved"], ["/deliverables", "Deliverables"], ["/notifications", "Notifications"], ...(isPr ? [["/pr", "Your PR shortlists"] as const] : []), ["/agency", "For businesses"]];
  // Only what the screen list does not already have. Notifications is the bell.
  const extra = links.filter(([href]) => !listed.includes(href) && !href.endsWith("/notifications"));
  const signOut = () => turnOff(admin ? "admin" : "creator").catch(() => {}).then(() => authFor(admin)!.auth.signOut(admin ? { scope: "local" } : undefined)).then(() => location.assign(admin ? "/admin/login?next=/admin" : "/login"));
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="fl-avatar" aria-label="Account menu">{photo && creator ? <img src={photo} alt="" /> : <b aria-hidden>{(admin ? email[0] : name === undefined ? "" : (name.trim() || email)[0])?.toUpperCase()}</b>}</SheetTrigger>
      <SheetContent className="fl-sheet fl-account">
        <div className="fl-head"><SheetTitle>Account</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X aria-hidden /></SheetClose></div>
        <p className="fl-email">{email}</p>
        <nav className="fl-list" aria-label="All screens" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          {menu}
          {!!extra.length && <section aria-label="More"><p className="fl-group" aria-hidden>More</p>{extra.map(([href, label]) => { const Icon = icons[href]!; return <Link key={href} href={href}><Icon size={21} aria-hidden />{label}<CaretRight className="fl-next" size={16} aria-hidden /></Link>; })}</section>}
        </nav>
        <button type="button" className="btn btn-outline" onClick={() => void signOut()}>Sign out</button>
      </SheetContent>
    </Sheet>
  );
}

/** Stand-in login picker, for local testing only. */
function Picker({ menu }: Menu) {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (<>
    <div className="who-pick"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="fl-avatar" aria-label="Account menu"><b aria-hidden>{name[0]?.toUpperCase() ?? "?"}</b></SheetTrigger>
      <SheetContent className="fl-sheet fl-account">
        <div className="fl-head"><SheetTitle>Account</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X aria-hidden /></SheetClose></div>
        <nav className="fl-list" aria-label="All screens">{menu}</nav>
      </SheetContent>
    </Sheet>
  </>);
}
