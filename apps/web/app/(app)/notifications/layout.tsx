import type { Metadata } from "next";

export const metadata: Metadata = { title: "Notifications - Fusio", description: "Your Fusio updates.", openGraph: { title: "Notifications - Fusio", description: "Your Fusio updates.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
