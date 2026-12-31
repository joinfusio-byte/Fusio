import type { Metadata } from "next";

export const metadata: Metadata = { title: "Brand and agency dashboard - Fusio", description: "Manage your campaigns, applicants and creators.", openGraph: { title: "Brand and agency dashboard - Fusio", description: "Manage your campaigns, applicants and creators.", siteName: "Fusio", images: ["/icon-512.png"] } };

import "../../../../features/business/screens.css";
import { ApprovalBanner } from "../../../../features/business/approval-banner";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="bzs col"><ApprovalBanner />{children}</div>;
}
