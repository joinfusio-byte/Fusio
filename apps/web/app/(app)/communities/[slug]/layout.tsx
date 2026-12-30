import type { Metadata } from "next";

export const metadata: Metadata = { title: "Campaign community - Fusio", description: "Updates and questions for one campaign.", openGraph: { title: "Campaign community - Fusio", description: "Updates and questions for one campaign.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
