import type { Metadata } from "next";

export const metadata: Metadata = { title: "Set up your profile - Fusio", description: "Add your niche, area and followers.", openGraph: { title: "Set up your profile - Fusio", description: "Add your niche, area and followers.", siteName: "Fusio", images: ["/icon-512.png"] } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
