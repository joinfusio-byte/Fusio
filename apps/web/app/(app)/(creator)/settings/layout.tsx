import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings - Fusio", description: "Your Fusio account settings.", openGraph: { title: "Settings - Fusio", description: "Your Fusio account settings.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
