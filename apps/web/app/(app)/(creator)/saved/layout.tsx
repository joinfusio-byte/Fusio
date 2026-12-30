import type { Metadata } from "next";

export const metadata: Metadata = { title: "Saved campaigns - Fusio", description: "Campaigns you saved.", openGraph: { title: "Saved campaigns - Fusio", description: "Campaigns you saved.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
