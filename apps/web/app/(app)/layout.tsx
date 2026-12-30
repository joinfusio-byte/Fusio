import Link from "next/link";
import { FormGuard, ThemeToggle } from "@fusio/ui";
import "./kit.css";
import "./chrome.css";
import "./ds.css";
import { Menu } from "./menu";
import { Logo } from "../logo";
import { SiteLinks } from "../intro";
import { Nav, TopEnd } from "./nav";
import { TopSearch } from "./top-search";
import { Who } from "./who";
import { Bell } from "./bell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      {/* Outside main, so the header is the same on every page whatever the page width. */}
      <header className="app-top"><Menu /><Logo /><Nav className="top-nav" /><span className="sp" /><TopSearch /><Link className="top-link" href="/agency">For agencies</Link><Bell /><TopEnd /><Who /><ThemeToggle /></header>
      <aside className="app-side"><h3>Fusio</h3><Nav className="col" /></aside>
      <main>{children}<footer className="row" style={{ flexWrap: "wrap" }}><Link href="/circles">Circles</Link><Link href="/communities">Community</Link><SiteLinks /></footer></main>
      <Nav className="bottom-nav" />
      <FormGuard />
    </div>
  );
}
