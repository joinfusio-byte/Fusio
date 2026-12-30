import type { Metadata } from "next";

export const metadata: Metadata = { title: "Business community - Fusio", description: "Message creators on your campaigns.", openGraph: { title: "Business community - Fusio", description: "Message creators on your campaigns.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
