import type { Metadata } from "next";

export const metadata: Metadata = { title: "New password - Fusio", description: "Choose a new password.", openGraph: { title: "New password - Fusio", description: "Choose a new password.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
