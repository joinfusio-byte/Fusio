import Link from "next/link";

export function CircleTabs({ on }: { on: "circles" | "rooms" }) {
  return (
    <nav className="tabs" aria-label="Community">
      <Link href="/circles" aria-current={on === "circles" ? "page" : undefined}>Circles</Link>
      <Link href="/communities" aria-current={on === "rooms" ? "page" : undefined}>Campaign rooms</Link>
    </nav>
  );
}
