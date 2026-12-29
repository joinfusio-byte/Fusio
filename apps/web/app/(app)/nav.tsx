"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./glyph";

// The phone bar has icons only, with the main action raised in the middle. Screen readers hear the names.
const phoneOrder: Record<string, number> = { "/home": 0, "/communities": 1, "/discover": 2, "/my-campaigns": 3, "/profile": 4, "/agency": 0, "/agency/applicants": 1, "/agency/new": 2, "/agency/community": 3 };

const items = [["/home", "Campaigns", "campaigns"], ["/discover", "Discover", "search"], ["/communities", "Communities", "community"], ["/my-campaigns", "My Campaigns", "mine"], ["/profile", "Profile", "profile"]] as const;
const agency = [["/agency", "Dashboard", "campaigns"], ["/agency/new", "New campaign", "plus"], ["/agency/applicants", "Applicants", "people"], ["/agency/community", "Community", "community"], ["/home", "Creator view", "profile"]] as const;

export function Nav({ className }: { className: string }) {
  const path = usePathname();
  const bar = className === "bottom-nav";
  const side = path.startsWith("/agency") ? agency : items;
  const list = bar ? [...side].sort((a, b) => (phoneOrder[a[0]] ?? 4) - (phoneOrder[b[0]] ?? 4)) : side;
  // "/home" is also the agency menu's way back to the creator side.
  const isOn = (href: string) => (href === "/agency" ? path === href : path.startsWith(href === "/home" && path.startsWith("/campaigns") ? "/campaigns" : href));
  const at = list.findIndex(([href]) => isOn(href));
  return (
    <nav className={className} aria-label="Main" style={bar ? ({ "--i": at, "--n": list.length } as React.CSSProperties) : undefined}>
      {bar && at >= 0 && at !== 2 && <span className="nav-glide" aria-hidden />}
      {list.map(([href, label, icon], i) => {
        const on = isOn(href);
        const shape = bar && href === "/home" && side === items ? "home" : bar && href === "/agency" ? "home" : icon;
        return <Link key={href} href={href} className={`${on ? "on" : ""}${bar && i === 2 ? " mid" : ""}`} aria-current={on ? "page" : undefined} aria-label={bar ? label : undefined}><Icon name={shape} />{!bar && label}</Link>;
      })}
    </nav>
  );
}
