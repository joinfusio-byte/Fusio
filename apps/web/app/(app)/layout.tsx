import Link from "next/link";
import { ThemeToggle } from "@fusio/ui";
import "./kit.css";
import { Nav } from "./nav";
import { Who } from "./who";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <aside className="app-side"><h3>Fusio</h3><Nav className="col" /></aside>
      <main><div className="row"><span className="sp" style={{ flex: 1 }} /><Link href="/agency/new">For agencies</Link><Who /><ThemeToggle /></div>{children}<footer className="row"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></footer></main>
      <Nav className="bottom-nav" />
    </div>
  );
}
