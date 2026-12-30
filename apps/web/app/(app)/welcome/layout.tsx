import type { Metadata } from "next";

export const metadata: Metadata = { title: "Welcome - Fusio", description: "Choose how you use Fusio.", openGraph: { title: "Welcome - Fusio", description: "Choose how you use Fusio.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
