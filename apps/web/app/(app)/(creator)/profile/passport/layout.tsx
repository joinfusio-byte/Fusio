import type { Metadata } from "next";

export const metadata: Metadata = { title: "Work Passport - Fusio", description: "Your finished work on Fusio.", openGraph: { title: "Work Passport - Fusio", description: "Your finished work on Fusio.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
