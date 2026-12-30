import type { Metadata } from "next";

export const metadata: Metadata = { title: "Media kit - Fusio", description: "Share your creator page with brands.", openGraph: { title: "Media kit - Fusio", description: "Share your creator page with brands.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
