import Link from "next/link";
import { FormGuard, ThemeToggle } from "@fusio/ui";
import "./kit.css";
import { SiteLinks } from "../intro";
import { Nav } from "./nav";
import { Who } from "./who";
import { Bell } from "./bell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <aside className="app-side"><h3>Fusio</h3><Nav className="col" /></aside>
      <main><header className="app-top"><Link className="brand" href="/home">Fusio</Link><span className="sp" /><Link className="top-link" href="/agency">For agencies</Link><Bell /><Who /><ThemeToggle /></header>{children}<footer className="row" style={{ flexWrap: "wrap" }}><SiteLinks /></footer></main>
      <Nav className="bottom-nav" />
      <FormGuard />
    </div>
  );
}
