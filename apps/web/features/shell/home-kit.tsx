import Link from "next/link";
import type { House } from "@fusio/ui";
import "./home-kit.css";

/** Shared Home building blocks, so every role's Home reads the same way. */
export type Shortcut = [href: string, label: string, hint: string, icon: typeof House];

export function Stats({ items }: { items: [label: string, value: number | string, href: string][] }) {
  if (!items.length) return null;
  return <div className="hx-stats">{items.map(([label, value, href]) => <Link key={label} href={href}><b>{value}</b><span>{label}</span></Link>)}</div>;
}

export function Shortcuts({ items, className }: { items: Shortcut[]; className?: string }) {
  return (
    <nav className={className ? `hx-shortcuts ${className}` : "hx-shortcuts"} aria-label="Shortcuts">
      <p className="hx-label">Shortcuts</p>
      <div>{items.map(([href, label, hint, Icon]) => (
        <Link key={href} href={href}><i aria-hidden><Icon size={20} /></i><b>{label}</b><span>{hint}</span></Link>
      ))}</div>
    </nav>
  );
}
