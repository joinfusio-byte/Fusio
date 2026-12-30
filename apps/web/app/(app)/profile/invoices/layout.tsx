import type { Metadata } from "next";

export const metadata: Metadata = { title: "Invoices - Fusio", description: "Make an invoice for a brand.", openGraph: { title: "Invoices - Fusio", description: "Make an invoice for a brand.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
