import type { Metadata } from "next";

export const metadata: Metadata = { title: "Circles - Fusio", description: "Join hashtag communities for your city and interests." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
