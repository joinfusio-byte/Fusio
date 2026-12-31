"use client";
import Link from "next/link";
import { SiteLinks } from "../../features/public/content";
import { useGuest } from "./load";

/** Signed-in members get the short footer. Visitors and the server render get the full one. */
export function SiteFooter() {
  const member = useGuest() === false;
  return (
    <footer className="row" style={{ flexWrap: "wrap" }}>
      {member ? (<>
        <a href="mailto:joinfusio@gmail.com">Contact</a><Link href="/#pricing">Fees</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
      </>) : (<><Link href="/circles">Circles</Link><Link href="/communities">Campaign rooms</Link><SiteLinks /></>)}
    </footer>
  );
}

export function VisitorNote({ children }: { children: string }) {
  return useGuest() === false ? null : <p className="muted small">{children}</p>;
}
