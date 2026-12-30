import type { Metadata } from "next";

export const metadata: Metadata = { title: "Business dashboard - Fusio", description: "Manage your campaigns and applicants.", openGraph: { title: "Business dashboard - Fusio", description: "Manage your campaigns and applicants.", siteName: "Fusio", images: ["/icon-512.png"] } };

import "../../../../features/business/screens.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="bzs col">{children}</div>;
}
