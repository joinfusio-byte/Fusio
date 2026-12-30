import type { Metadata } from "next";

export const metadata: Metadata = { title: "Team - Fusio", description: "Invite and manage team members.", openGraph: { title: "Team - Fusio", description: "Invite and manage team members.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
