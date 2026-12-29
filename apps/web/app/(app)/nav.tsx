"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./glyph";

const items = [["/home", "Campaigns", "campaigns"], ["/discover", "Discover", "search"], ["/communities", "Communities", "community"], ["/my-campaigns", "My Campaigns", "mine"], ["/profile", "Profile", "profile"]] as const;
const agency = [["/agency", "Dashboard", "campaigns"], ["/agency/new", "New campaign", "plus"], ["/agency/applicants", "Applicants", "people"], ["/agency/community", "Community", "community"], ["/home", "Creator view", "profile"]] as const;

export function Nav({ className }: { className: string }) {
  const path = usePathname();
  return (
    <nav className={className} aria-label="Main">
      {(path.startsWith("/agency") ? agency : items).map(([href, label, icon]) => {
        const on = href === "/agency" ? path === href : path.startsWith(href === "/home" && path.startsWith("/campaigns") ? "/campaigns" : href);
        return <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}><Icon name={icon} />{label}</Link>;
      })}
    </nav>
  );
}
