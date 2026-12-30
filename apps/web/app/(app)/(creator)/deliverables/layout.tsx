import type { Metadata } from "next";

export const metadata: Metadata = { title: "Deliverables - Fusio", description: "Submit and track your work.", openGraph: { title: "Deliverables - Fusio", description: "Submit and track your work.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
