import type { Metadata } from "next";

export const metadata: Metadata = { title: "Creator profile - Fusio", description: "A creator profile as verified businesses see it.", openGraph: { title: "Creator profile - Fusio", description: "A creator profile as verified businesses see it.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
