import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create account - Fusio", description: "Join Fusio as a creator, agency or brand.", openGraph: { title: "Create account - Fusio", description: "Join Fusio as a creator, agency or brand.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
