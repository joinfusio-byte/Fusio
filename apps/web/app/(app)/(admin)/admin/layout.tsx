import type { Metadata } from "next";
import { AdminGuard } from "./guard";

// The admin side installs as its own app, with its own name and icon.
export const metadata: Metadata = { title: "Fusio Admin", manifest: "/admin.webmanifest", icons: { icon: "/admin-192.png", apple: "/admin-192.png" }, appleWebApp: { title: "Fusio Admin" } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <><AdminGuard />{children}</>;
}
