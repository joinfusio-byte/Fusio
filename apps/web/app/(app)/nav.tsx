"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./glyph";

// The phone bar is a pill of four, with the main action in its own circle. Only the current page shows its name.
const phoneOrder: Record<string, number> = { "/home": 0, "/discover": 1, "/communities": 2, "/profile": 3, "/my-campaigns": 4, "/agency": 0, "/agency/applicants": 1, "/agency/community": 2, "/agency/new": 4 };

const items = [["/home", "Campaigns", "campaigns"], ["/discover", "Discover", "search"], ["/communities", "Communities", "community"], ["/my-campaigns", "My Campaigns", "mine"], ["/profile", "Profile", "profile"]] as const;
const agency = [["/agency", "Dashboard", "campaigns"], ["/agency/new", "New campaign", "plus"], ["/agency/applicants", "Applicants", "people"], ["/agency/community", "Community", "community"], ["/home", "Creator view", "profile"]] as const;

export function Nav({ className }: { className: string }) {
  const path = usePathname();
  const bar = className === "bottom-nav";
  const side = path.startsWith("/agency") ? agency : items;
  const list = bar ? [...side].sort((a, b) => (phoneOrder[a[0]] ?? 4) - (phoneOrder[b[0]] ?? 4)) : side;
  // "/home" is also the agency menu's way back to the creator side.
  const isOn = (href: string) => (href === "/agency" ? path === href : path.startsWith(href === "/home" && path.startsWith("/campaigns") ? "/campaigns" : href));
  const link = ([href, label, icon]: (typeof list)[number]) => {
    const on = isOn(href);
    const shape = bar && (href === "/agency" || (href === "/home" && side === items)) ? "home" : icon;
    return <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined} aria-label={bar ? label : undefined}><Icon name={shape} />{!bar ? label : on && <span>{href === "/home" && side === items ? "Home" : label}</span>}</Link>;
  };
  // In the phone bar the last item stands alone.
  return (
    <nav className={className} aria-label="Main">
      {bar ? <><div className="nav-pill">{list.slice(0, -1).map(link)}</div>{link(list[list.length - 1])}</> : list.map(link)}
    </nav>
  );
}
