"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./glyph";

// The phone bar has icons only, with the main action raised in the middle. Screen readers hear the names.
const phoneOrder: Record<string, number> = { "/home": 0, "/communities": 1, "/discover": 2, "/my-campaigns": 3, "/profile": 4, "/agency": 0, "/agency/applicants": 1, "/agency/new": 2, "/agency/community": 3 };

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
  // The dot moves as soon as a tab is tapped, without waiting for the next page to load.
  const [tapped, setTapped] = useState("");
  useEffect(() => setTapped(""), [path]);
  const now = tapped || path;
  const isOn = (href: string) => (href === "/agency" || href === "/admin" ? now === href : now.startsWith(href === "/home" && now.startsWith("/campaigns") ? "/campaigns" : href));
  const at = list.findIndex(([href]) => isOn(href));
  // Admin has four tabs, so it has no middle button or bump.
  const middle = bar && list.length === 5 ? 2 : -1;
  return (
    <nav className={`${className}${bar && hidden ? " away" : ""}${bar && middle < 0 ? " flat" : ""}`} aria-label="Main" style={bar ? ({ "--i": Math.max(at, 0), "--n": list.length } as React.CSSProperties) : undefined}>
      {bar && <span className={`nav-glide${at < 0 || at === middle ? " off" : ""}`} aria-hidden />}
      {list.map(([href, label, icon], i) => {
        const on = isOn(href);
        const shape = bar && (href === "/agency" || href === "/admin" || (href === "/home" && side === items)) ? "home" : icon;
        return <Link key={href} href={href} onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setTapped(href); }} className={`${on ? "on" : ""}${i === middle ? " mid" : ""}`} aria-current={on ? "page" : undefined} aria-label={bar ? label : undefined}><Icon name={shape} />{!bar && label}</Link>;
      })}
    </nav>
  );
}
