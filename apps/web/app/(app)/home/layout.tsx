import type { Metadata } from "next";
import { indexing } from "../../../lib/site";

export const metadata: Metadata = { title: "Campaigns in Coimbatore - Fusio", description: "Paid and barter campaigns from agencies for Coimbatore creators.", robots: { index: indexing } };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
