"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./glyph";
import { useGuest } from "./load";

// The phone bar shows each icon with its name.
const phoneOrder: Record<string, number> = { "/home": 0, "/discover": 1, "/saved": 2, "/communities": 3, "/profile": 4, "/agency": 0, "/agency/applicants": 1, "/agency/new": 2, "/agency/community": 3 };

const items = [["/home", "Home", "campaigns"], ["/discover", "Discover", "search"], ["/saved", "Saved", "bookmark"], ["/my-campaigns", "My campaigns", "clipboard"], ["/communities", "Community", "community"], ["/profile", "Profile", "profile"]] as const;
// The phone bar and the desktop top bar each leave out what the other carries.
const phoneBar = [items[0], items[1], items[2], ["/communities", "Chat", "community"], items[5]] as const;
const topBar = items.slice(0, 5);
// On the campaign screens the phone bar carries My campaigns in place of Chat, and shows counts.
const mineRoutes = ["/my-campaigns", "/saved", "/deliverables", "/notifications"];
const mineBar = [items[0], items[1], items[2], items[3], items[5]] as const;

/** Join for a visitor, profile for a member. Creator side only. */
export function TopEnd() {
  const path = usePathname();
  const guest = useGuest();
  if (guest === undefined || path.startsWith("/admin") || path.startsWith("/agency")) return null;
  return guest ? <Link className="btn btn-primary" href="/signup?as=creator">Join Fusio</Link> : <Link className="p4-avatar" href="/profile" aria-label="Your profile"><Icon name="profile" /></Link>;
}
const agency = [["/agency", "Dashboard", "campaigns"], ["/agency/new", "New campaign", "plus"], ["/agency/applicants", "Applicants", "people"], ["/agency/community", "Community", "community"], ["/home", "Creator view", "profile"]] as const;
const admin = [["/admin", "Overview", "check"], ["/admin/lists", "Users", "people"], ["/admin/options", "Options", "mine"], ["/home", "Creator view", "profile"]] as const;

export function Nav({ className }: { className: string }) {
  const path = usePathname();
  const bar = className === "bottom-nav";
  const creator = !path.startsWith("/admin") && !path.startsWith("/agency");
  const side = path.startsWith("/admin") ? admin : path.startsWith("/agency") ? agency : bar ? (mineRoutes.includes(path) ? mineBar : phoneBar) : className === "top-nav" ? topBar : items;
  const [counts, setCounts] = useState<{ action: number; saved: number }>();
  useEffect(() => {
    const take = (e: Event) => setCounts((e as CustomEvent<{ action: number; saved: number }>).detail);
    addEventListener("fusio-counts", take);
    return () => removeEventListener("fusio-counts", take);
  }, []);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    setHidden(false);
    let last = window.scrollY;
    const scroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 80);
      last = y;
    };
    addEventListener("scroll", scroll, { passive: true });
    return () => removeEventListener("scroll", scroll);
  }, [path]);
  const order = mineRoutes.includes(path) ? { ...phoneOrder, "/my-campaigns": 3 } : phoneOrder;
  const list = bar ? [...side].sort((a, b) => (order[a[0]] ?? 4) - (order[b[0]] ?? 4)) : side;
  const badge = (href: string) => (!mineRoutes.includes(path) ? 0 : href === "/saved" ? counts?.saved : href === "/my-campaigns" ? counts?.action : 0) ?? 0;
  // "/home" is also the agency menu's way back to the creator side.
  // The dot moves as soon as a tab is tapped, without waiting for the next page to load.
  const [tapped, setTapped] = useState("");
  useEffect(() => setTapped(""), [path]);
  // Deliverables and Notifications belong to My campaigns.
  const now = tapped || (path === "/deliverables" || path === "/notifications" ? "/my-campaigns" : path);
  const isOn = (href: string) => (href === "/agency" || href === "/admin" ? now === href : now.startsWith(href === "/discover" && now.startsWith("/campaigns") ? "/campaigns" : href));
  const at = list.findIndex(([href]) => isOn(href));
  // Admin has four tabs, so it has no middle button or bump.
  const middle: number = -1;
  // Creators use the top bar on a wide screen, agencies and admins keep the side menu.
  if (creator ? className === "col" : className === "top-nav") return null;
  return (
    <nav className={`${className}${bar && hidden ? " away" : ""}${bar && middle < 0 ? " flat" : ""}`} aria-label="Main" style={bar ? ({ "--i": Math.max(at, 0), "--n": list.length } as React.CSSProperties) : undefined}>
      {bar && <span className={`nav-glide${at < 0 || at === middle ? " off" : ""}`} aria-hidden />}
      {list.map(([href, label, icon], i) => {
        const on = isOn(href);
        const shape = bar && (href === "/agency" || href === "/admin" || (href === "/home" && creator)) ? "home" : icon;
        return <Link key={href} href={href} onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setTapped(href); }} className={`${on ? "on" : ""}${i === middle ? " mid" : ""}`} aria-current={on ? "page" : undefined} ><Icon name={shape} />{bar ? <span>{label}</span> : label}{badge(href) > 0 && <b className="nav-badge">{badge(href)}</b>}</Link>;
      })}
    </nav>
  );
}
