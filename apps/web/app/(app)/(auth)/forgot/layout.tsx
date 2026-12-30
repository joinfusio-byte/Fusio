import type { Metadata } from "next";

export const metadata: Metadata = { title: "Forgot password - Fusio", description: "Reset your Fusio password.", openGraph: { title: "Forgot password - Fusio", description: "Reset your Fusio password.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
