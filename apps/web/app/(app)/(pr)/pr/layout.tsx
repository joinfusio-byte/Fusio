import type { Metadata } from "next";

export const metadata: Metadata = { title: "Agency-invited sheets - Fusio", robots: { index: false } };

import "../../../../features/business/screens.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="bzs col">{children}</div>;
}
