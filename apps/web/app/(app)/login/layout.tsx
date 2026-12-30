import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in - Fusio", description: "Sign in to Fusio.", openGraph: { title: "Sign in - Fusio", description: "Sign in to Fusio.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
