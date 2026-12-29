"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./glyph";

// The phone bar is one floating pill with the main page in the middle. It hides while scrolling down.
const phoneOrder: Record<string, number> = { "/discover": 0, "/communities": 1, "/home": 2, "/my-campaigns": 3, "/profile": 4, "/agency/applicants": 0, "/agency/community": 1, "/agency": 2, "/agency/new": 3 };

const items = [["/home", "Campaigns", "campaigns"], ["/discover", "Discover", "search"], ["/communities", "Communities", "community"], ["/my-campaigns", "My Campaigns", "mine"], ["/profile", "Profile", "profile"]] as const;
const agency = [["/agency", "Dashboard", "campaigns"], ["/agency/new", "New campaign", "plus"], ["/agency/applicants", "Applicants", "people"], ["/agency/community", "Community", "community"], ["/home", "Creator view", "profile"]] as const;
const admin = [["/admin", "Overview", "check"], ["/admin/lists", "Users", "people"], ["/admin/options", "Options", "mine"], ["/home", "Creator view", "profile"]] as const;

export function Nav({ className }: { className: string }) {
  const path = usePathname();
  const bar = className === "bottom-nav";
  const side = path.startsWith("/admin") ? admin : path.startsWith("/agency") ? agency : items;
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
  const list = bar ? [...side].sort((a, b) => (phoneOrder[a[0]] ?? 4) - (phoneOrder[b[0]] ?? 4)) : side;
  // "/home" is also the agency menu's way back to the creator side.
  const isOn = (href: string) => (href === "/agency" || href === "/admin" ? path === href : path.startsWith(href === "/home" && path.startsWith("/campaigns") ? "/campaigns" : href));
  const link = ([href, label, icon]: (typeof list)[number]) => {
    const on = isOn(href);
    const shape = bar && (href === "/agency" || (href === "/home" && side === items)) ? "home" : icon;
    return <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined} aria-label={bar ? label : undefined}><Icon name={shape} />{!bar ? label : on && <span>{href === "/home" && side === items ? "Home" : label}</span>}</Link>;
  };
  return <nav className={`${className}${bar && hidden ? " away" : ""}`} aria-label="Main">{list.map(link)}</nav>;
}
