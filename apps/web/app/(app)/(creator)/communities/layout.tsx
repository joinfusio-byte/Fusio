import type { Metadata } from "next";

export const metadata: Metadata = { title: "Communities - Fusio", description: "Campaign communities you have joined.", openGraph: { title: "Communities - Fusio", description: "Campaign communities you have joined.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
