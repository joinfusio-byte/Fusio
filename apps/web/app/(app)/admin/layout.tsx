import type { Metadata } from "next";

// The admin side installs as its own app, with its own name and icon.
export const metadata: Metadata = { title: "Fusio Admin" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
