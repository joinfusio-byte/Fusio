import type { Metadata } from "next";

export const metadata: Metadata = { title: "Creator media kit - Fusio", description: "A creator media kit on Fusio.", openGraph: { title: "Creator media kit - Fusio", description: "A creator media kit on Fusio.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
