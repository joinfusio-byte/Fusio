import type { Metadata } from "next";

export const metadata: Metadata = { title: "My campaigns - Fusio", description: "Track your applications.", openGraph: { title: "My campaigns - Fusio", description: "Track your applications.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
