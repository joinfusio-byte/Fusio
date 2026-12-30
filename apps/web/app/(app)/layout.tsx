import Link from "next/link";
import { FormGuard } from "@fusio/ui";
import "@fusio/ui/components.css";
import "@fusio/ui/controls.css";
import "@fusio/ui/feedback.css";
import "@fusio/ui/base.css";
import { SiteLinks } from "../../features/public/content";
import { Shell } from "../../features/shell/shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const footer = <footer className="row" style={{ flexWrap: "wrap" }}><Link href="/circles">Circles</Link><Link href="/communities">Campaign rooms</Link><SiteLinks /></footer>;
  return <><Shell footer={footer}>{children}</Shell><FormGuard /></>;
}
