import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin sign in - Fusio", description: "Sign in to Fusio Admin.", openGraph: { title: "Admin sign in - Fusio", description: "Sign in to Fusio Admin.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
