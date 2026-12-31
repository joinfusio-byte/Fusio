"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BellIcon, Bookmark, CaretRight, ClipboardList, LayoutDashboard, Select, Send, ShieldCheck, Storefront, UserRound, UsersRound, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { api, devUser, users, type Me } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";
import { usePrMode, type PrStatus } from "../pr-role/api";

type Menu = { menu: ReactNode; listed: string[]; cta?: ReactNode };
const icons: Record<string, typeof UserRound> = { "/admin": LayoutDashboard, "/agency/me": UserRound, "/agency/team": UsersRound, "/agency/notifications": BellIcon, "/pr": ClipboardList, "/profile": UserRound, "/saved": Bookmark, "/deliverables": Send, "/notifications": BellIcon, "/agency": Storefront, "/pr-mode/request": ShieldCheck, "/pr-mode/shortlists": ClipboardList, "/consents": ShieldCheck };

export function Account(props: Menu) {
  return supabase ? <AccountMenu {...props} /> : <Picker {...props} />;
}

type Links = readonly (readonly [href: string, label: string])[];

/** The PR entry in the avatar menu: request, pending, or the way into PR mode. */
const prLink = (status: PrStatus | undefined): Links =>
  status?.status === "approved" ? [["/pr-mode/shortlists", "PR mode"]]
    : status?.status === "pending" ? [["/pr-mode/request", "PR role: pending approval"]]
    : status ? [["/pr-mode/request", "Request PR role"]]
    : [];

/** A bottom sheet on a phone, a panel under the avatar on a wide screen. */
function AccountMenu({ menu, listed, cta }: Menu) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    addEventListener("fusio-account", show);
    return () => removeEventListener("fusio-account", show);
  }, []);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>();
  const [photo, setPhoto] = useState<string | null>(null);
  const [invited, setInvited] = useState(false);
  const [kind, setKind] = useState<string>();
  const [name, setName] = useState<string>();
  const agency = /^\/agency(\/|$)/.test(path);
  const creator = !agency && !admin;
  const pr = usePrMode(creator && !!email);
  useEffect(() => { dispatchEvent(new CustomEvent("fusio-counts", { detail: { photo: creator ? photo : null } })); }, [creator, photo]);
  useEffect(() => {
    if (email && !admin) api<Me & { pr?: boolean; agencies?: { kind?: string }[] }>("creator", "/me").then((me) => { setKind(me.agencies?.[0]?.kind); setName(me.name); setPhoto(me.creatorProfile?.photoUrl ?? null); setInvited(!!me.pr); }, () => setName(""));
  }, [email, admin]);
  useEffect(() => {
    const side = onAdmin();
    setAdmin(side);
    const { data } = authFor(side)!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  if (email === undefined) return <span className="fl-avatar fl-avatar-wait" aria-hidden />;
  if (!email) return <Link className="fl-login" href={admin ? "/admin/login?next=/admin" : agency ? "/login?as=agency" : "/login"}>Log in</Link>;
  const links: Links = admin ? [["/admin", "Admin overview"], ["/admin?tab=pr", "PR requests"]]
    : agency ? [["/agency/me", kind === "brand" ? "Brand profile" : kind === "agency" ? "Agency profile" : "Business profile"], ...(kind === "brand" ? [] : [["/agency/team", "Team"] as const]), ["/agency/notifications", "Notifications"]]
    : [["/profile", "Profile"], ["/saved", "Saved"], ["/deliverables", "Deliverables"], ["/consents", "PR consent requests"], ["/notifications", "Notifications"],
      ...prLink(pr.status),
      // Legacy agency invites keep working; they are not the approved PR role.
      ...(invited ? [["/pr", "Agency-invited sheets"] as const] : []),
      ["/agency", "For businesses"]];
  // Only what the screen list does not already have. Notifications shows on phones only; wider screens have the bell.
  const extra = links.filter(([href]) => !listed.includes(href));
  const signOut = () => turnOff(admin ? "admin" : "creator").catch(() => {}).then(() => authFor(admin)!.auth.signOut(admin ? { scope: "local" } : undefined)).then(() => location.assign(admin ? "/admin/login?next=/admin" : "/login"));
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="fl-avatar" aria-label="Account menu">{photo && creator ? <img src={photo} alt="" /> : <b aria-hidden>{(admin ? email[0] : name === undefined ? "" : (name.trim() || email)[0])?.toUpperCase()}</b>}</SheetTrigger>
      <SheetContent className="fl-sheet fl-account">
        <div className="fl-head"><SheetTitle>Menu</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X size={20} aria-hidden /></SheetClose></div>
        <p className="fl-email">{email}</p>
        <nav className="fl-list" aria-label="All screens" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          {menu}
          {!!extra.length && <section aria-label="More"><p className="fl-group" aria-hidden>More</p>{extra.map(([href, label]) => { const Icon = icons[href] ?? UserRound; return <Link key={href} href={href} className={href.endsWith("/notifications") ? "fl-phone-only" : undefined}><Icon size={20} aria-hidden />{label}<CaretRight className="fl-next" size={20} aria-hidden /></Link>; })}</section>}
        </nav>
        {cta}
        <button type="button" className="btn btn-outline" onClick={() => void signOut()}>Sign out</button>
      </SheetContent>
    </Sheet>
  );
}

/** Stand-in login picker, for local testing only. */
function Picker({ menu, listed }: Menu) {
  const path = usePathname();
  const side = path.startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    addEventListener("fusio-account", show);
    return () => removeEventListener("fusio-account", show);
  }, []);
  const pr = usePrMode(side === "creator");
  useEffect(() => setName(devUser(side)), [side]);
  useEffect(() => setOpen(false), [path]);
  const extra = side === "creator" ? prLink(pr.status).filter(([href]) => !listed.includes(href)) : [];
  return (<>
    <div className="who-pick"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="fl-avatar" aria-label="Account menu"><b aria-hidden>{name[0]?.toUpperCase() ?? "?"}</b></SheetTrigger>
      <SheetContent className="fl-sheet fl-account">
        <div className="fl-head"><SheetTitle>Menu</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X size={20} aria-hidden /></SheetClose></div>
        <nav className="fl-list" aria-label="All screens" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          {menu}
          {!!extra.length && <section aria-label="More"><p className="fl-group" aria-hidden>More</p>{extra.map(([href, label]) => { const Icon = icons[href] ?? UserRound; return <Link key={href} href={href} className={href.endsWith("/notifications") ? "fl-phone-only" : undefined}><Icon size={20} aria-hidden />{label}<CaretRight className="fl-next" size={20} aria-hidden /></Link>; })}</section>}
        </nav>
      </SheetContent>
    </Sheet>
  </>);
}
