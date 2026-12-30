import type { Metadata } from "next";

export const metadata: Metadata = { title: "Join a team - Fusio", description: "Accept a team invite.", openGraph: { title: "Join a team - Fusio", description: "Accept a team invite.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
