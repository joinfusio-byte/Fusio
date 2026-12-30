"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../components/ui/sheet";
import { Icon } from "./glyph";
import { useGuest } from "./load";
import { ThemeChoice } from "./theme-choice";

type Row = readonly [href: string, label: string, icon: Parameters<typeof Icon>[0]["name"]];
const find: Row[] = [["/home", "Home", "campaigns"], ["/discover", "Discover", "search"], ["/circles", "Circles", "people"], ["/communities", "Communities", "community"]];
const work: Row[] = [["/my-campaigns", "My campaigns", "clipboard"], ["/deliverables", "Deliverables", "send"], ["/saved", "Saved campaigns", "bookmark"], ["/notifications", "Notifications", "check"]];
const titles = [...find, ...work, ["/profile", "Me"], ["/campaigns", "Campaign"]] as const;
const tools: Row[] = [["/profile/passport", "Work Passport", "done"], ["/profile/kit", "Media kit", "profile"], ["/profile/invoices", "Invoices", "clipboard"]];

/** The grouped full-screen menu on phones. Creator side only. */
export function Menu() {
  const path = usePathname();
  const guest = useGuest();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  if (/^\/(agency|admin|pr)(\/|$)/.test(path)) return null;
  const group = (title: string, rows: Row[]) => (
    <section className="fx-group" aria-label={title}>
      <h3>{title}</h3>
      {rows.map(([href, label, icon]) => <SheetClose asChild key={href}><Link href={href} aria-current={path === href ? "page" : undefined}><Icon name={icon} />{label}</Link></SheetClose>)}
    </section>
  );
  return (
    <><Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="fx-menu-btn" aria-label="Open menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg></SheetTrigger>
      <SheetContent>
        <div className="fx-sheet-head"><SheetTitle>Menu</SheetTitle><SheetClose className="fx-close" aria-label="Close menu">×</SheetClose></div>
        {guest === false && <SheetClose asChild><Link className="fx-user" href="/profile"><Icon name="profile" /><span><b>Your profile</b>View and edit</span></Link></SheetClose>}
        {guest && <SheetClose asChild><Link className="fx-user" href="/signup?as=creator"><Icon name="profile" /><span><b>Join Fusio</b>Set up your creator profile</span></Link></SheetClose>}
        {group("Find", find)}
        {guest === false && group("Your work", work)}
        {guest === false && group("Tools", tools)}
        <section className="fx-group" aria-label="Appearance"><h3>Appearance</h3><ThemeChoice /></section>
      </SheetContent>
    </Sheet><span className="fx-title" aria-hidden="true">{titles.find(([href]) => path === href || path.startsWith(`${href}/`))?.[1] ?? "Fusio"}</span></>
  );
}
