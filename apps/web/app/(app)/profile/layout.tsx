import type { Metadata } from "next";

export const metadata: Metadata = { title: "Profile - Fusio", description: "Your creator profile and account.", openGraph: { title: "Profile - Fusio", description: "Your creator profile and account.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
