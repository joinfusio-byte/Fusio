import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin lists - Fusio", description: "Users, businesses and campaigns.", openGraph: { title: "Admin lists - Fusio", description: "Users, businesses and campaigns.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
