import type { Metadata } from "next";

export const metadata: Metadata = { title: "Review work - Fusio", description: "Approve creator work or ask for changes.", openGraph: { title: "Review work - Fusio", description: "Approve creator work or ask for changes.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
