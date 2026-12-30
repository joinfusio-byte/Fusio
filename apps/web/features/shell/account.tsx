"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Select, X } from "@fusio/ui";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { ThemeChoice } from "../../app/(app)/theme-choice";
import { api, devUser, users, type Me } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";

export function Account() {
  return supabase ? <AccountMenu /> : <Picker />;
}

type Links = readonly (readonly [href: string, label: string])[];

/** A bottom sheet on a phone, a panel under the avatar on a wide screen. */
function AccountMenu() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>();
  const [photo, setPhoto] = useState<string | null>(null);
  const [isPr, setIsPr] = useState(false);
  const agency = /^\/agency(\/|$)/.test(path);
  const pr = /^\/pr(\/|$)/.test(path);
  const creator = !agency && !admin;
  useEffect(() => {
    if (email && creator) api<Me & { pr?: boolean }>("creator", "/me").then((me) => { setPhoto(me.creatorProfile?.photoUrl ?? null); setIsPr(!!me.pr); }, () => {});
  }, [email, creator]);
  useEffect(() => {
    const side = onAdmin();
    setAdmin(side);
    const { data } = authFor(side)!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  if (email === undefined) return null;
  if (!email) return <Link className="fl-join fl-signin" href={admin ? "/admin/login?next=/admin" : agency ? "/login?as=agency" : "/login"}>Sign in</Link>;
  const links: Links = admin ? [["/admin", "Admin overview"]]
    : agency ? [["/agency/me", "Business profile"], ["/agency/team", "Team"], ["/agency/notifications", "Notifications"]]
    : pr ? [["/pr", "Your shortlists"]]
    : [["/profile", "Profile"], ["/notifications", "Notifications"], ...(isPr ? [["/pr", "Your PR shortlists"] as const] : []), ["/agency", "For businesses"]];
  const signOut = () => turnOff(admin ? "admin" : "creator").catch(() => {}).then(() => authFor(admin)!.auth.signOut(admin ? { scope: "local" } : undefined)).then(() => location.assign(admin ? "/admin/login?next=/admin" : "/login"));
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="fl-avatar" aria-label="Account menu">{photo && creator ? <img src={photo} alt="" /> : <b aria-hidden>{email[0]!.toUpperCase()}</b>}</SheetTrigger>
      <SheetContent className="fl-sheet fl-account">
        <div className="fl-head"><SheetTitle>Account</SheetTitle><SheetClose className="fl-icon" aria-label="Close"><X aria-hidden /></SheetClose></div>
        <p className="fl-email">{email}</p>
        <nav className="fl-list" aria-label="Account">{links.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}</nav>
        <ThemeChoice />
        <button type="button" className="btn btn-outline" onClick={() => void signOut()}>Sign out</button>
      </SheetContent>
    </Sheet>
  );
}

/** Stand-in login picker, for local testing only. */
function Picker() {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  return <div className="who-pick"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>;
}
