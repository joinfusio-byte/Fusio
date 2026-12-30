import type { Metadata } from "next";

export const metadata: Metadata = { title: "Business notifications - Fusio", description: "Updates on your campaigns.", openGraph: { title: "Business notifications - Fusio", description: "Updates on your campaigns.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
