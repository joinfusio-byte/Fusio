import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin options - Fusio", description: "Cities and categories.", openGraph: { title: "Admin options - Fusio", description: "Cities and categories.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
