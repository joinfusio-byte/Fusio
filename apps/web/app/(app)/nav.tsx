"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { CreateSheet } from "./create-sheet";
import { Icon } from "./glyph";
import { useGuest } from "./load";

// The phone bar shows icons, and the name of the open tab only.
const phoneOrder: Record<string, number> = { "/home": 0, "/discover": 1, "/saved": 2, "/my-campaigns": 3, "/profile": 4, "/agency": 0, "/agency/applicants": 1, "/agency/new": 2, "/agency/community": 3 };

const items = [["/home", "Home", "campaigns"], ["/discover", "Discover", "search"], ["/saved", "Saved", "bookmark"], ["/my-campaigns", "My campaigns", "clipboard"], ["/communities", "Community", "community"], ["/profile", "Profile", "profile"]] as const;
// The phone bar and the desktop top bar each leave out what the other carries.
const phoneBar = [items[0], items[1], items[2], items[3], items[5]] as const;
const topBar = items.slice(0, 5);
// The campaign screens show counts in the menus.
const mineRoutes = ["/my-campaigns", "/saved", "/deliverables", "/notifications"];

/** Join for a visitor, profile for a member. Creator side only. */
export function TopEnd() {
  const path = usePathname();
  const guest = useGuest();
  if (guest === undefined || path === "/pr" || path.startsWith("/pr/") || path.startsWith("/admin") || path.startsWith("/agency")) return null;
  return guest ? <Link className="btn btn-primary" href="/signup?as=creator">Join Fusio</Link> : <Link className="p4-avatar" href="/profile" aria-label="Your profile"><Icon name="profile" /></Link>;
}
const agency = [["/agency", "Dashboard", "campaigns"], ["/agency/new", "New campaign", "plus"], ["/agency/applicants", "Applicants", "people"], ["/agency/community", "Community", "community"], ["/home", "Creator view", "profile"]] as const;
const admin = [["/admin", "Overview", "check"], ["/admin/lists", "Users", "people"], ["/admin/options", "Options", "mine"], ["/home", "Creator view", "profile"]] as const;

export function Nav({ className }: { className: string }) {
  const path = usePathname();
  const bar = className === "bottom-nav";
  const creator = !path.startsWith("/admin") && !path.startsWith("/agency");
  const side = path.startsWith("/admin") ? admin : path.startsWith("/agency") ? agency : bar ? phoneBar : className === "top-nav" ? topBar : items;
  const [counts, setCounts] = useState<{ action: number; saved: number }>();
  useEffect(() => {
    const take = (e: Event) => setCounts((e as CustomEvent<{ action: number; saved: number }>).detail);
    addEventListener("fusio-counts", take);
    return () => removeEventListener("fusio-counts", take);
  }, []);
  // The centre button carries New campaign and Saved, so the phone bar leaves them out.
  const sheet = bar && !path.startsWith("/admin");
  const list = bar ? [...side].sort((a, b) => (phoneOrder[a[0]] ?? 4) - (phoneOrder[b[0]] ?? 4)).filter(([href]) => !sheet || (href !== "/saved" && href !== "/agency/new")) : side;
  const badge = (href: string) => (!mineRoutes.includes(path) ? 0 : href === "/saved" ? counts?.saved : href === "/my-campaigns" ? counts?.action : 0) ?? 0;
  // "/home" is also the agency menu's way back to the creator side.
  // The highlight moves as soon as a tab is tapped, without waiting for the next page to load.
  const [tapped, setTapped] = useState("");
  useEffect(() => setTapped(""), [path]);
  // Deliverables and Notifications belong to My campaigns.
  const now = tapped || (path === "/deliverables" || path === "/notifications" ? "/my-campaigns" : path);
  const isOn = (href: string) => (href === "/agency" || href === "/admin" ? now === href : now.startsWith(href === "/discover" && now.startsWith("/campaigns") ? "/campaigns" : href));
  // Creators use the top bar on a wide screen, agencies and admins keep the side menu.
  // A PR account has no creator or agency screens to go to.
  if (path === "/pr" || path.startsWith("/pr/")) return null;
  if (creator ? className === "col" : className === "top-nav") return null;
  return (
    <nav className={bar ? `${className} flat` : className} aria-label="Main">
      {list.map(([href, label, icon], i) => {
        const on = isOn(href);
        const shape = bar && (href === "/agency" || href === "/admin" || (href === "/home" && creator)) ? "home" : icon;
        return <Fragment key={href}>{sheet && i === 2 && <CreateSheet agency={!creator} />}<Link href={href} aria-label={bar && label === "My campaigns" ? label : undefined} onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setTapped(href); }} className={on ? "on" : ""} aria-current={on ? "page" : undefined} ><Icon name={shape} />{bar ? <span>{label === "My campaigns" ? "Campaigns" : label === "New campaign" ? "New" : label}</span> : label}{badge(href) > 0 && <b className="nav-badge">{badge(href)}</b>}</Link></Fragment>;
      })}
    </nav>
  );
}
