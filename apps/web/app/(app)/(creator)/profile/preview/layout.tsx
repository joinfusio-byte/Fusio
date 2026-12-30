import type { Metadata } from "next";

export const metadata: Metadata = { title: "Profile preview - Fusio", description: "Your profile as businesses see it.", openGraph: { title: "Profile preview - Fusio", description: "Your profile as businesses see it.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
