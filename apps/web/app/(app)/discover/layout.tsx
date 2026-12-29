import type { Metadata } from "next";
import { indexing } from "../../../lib/site";

export const metadata: Metadata = { title: "Discover campaigns - Fusio", description: "Filter Coimbatore creator campaigns by city, category and pay.", robots: { index: indexing } };

export default function DiscoverLayout({ children }: { children: React.ReactNode }) {
  return children;
}
