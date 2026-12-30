import type { Metadata } from "next";

export const metadata: Metadata = { title: "Applicants - Fusio", description: "Compare, shortlist and select creators.", openGraph: { title: "Applicants - Fusio", description: "Compare, shortlist and select creators.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
