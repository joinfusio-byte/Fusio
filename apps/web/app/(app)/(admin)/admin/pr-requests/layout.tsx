import type { Metadata } from "next";

export const metadata: Metadata = { title: "PR requests - Fusio Admin", robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
