import type { Metadata } from "next";

export const metadata: Metadata = { title: "Publish a campaign - Fusio", description: "Set pay, deliverables and a deadline.", openGraph: { title: "Publish a campaign - Fusio", description: "Set pay, deliverables and a deadline.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
