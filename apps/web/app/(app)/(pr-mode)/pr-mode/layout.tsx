import type { Metadata } from "next";

export const metadata: Metadata = { title: "PR mode - Fusio", robots: { index: false } };

/** No guard here: /pr-mode/request must stay reachable before approval.
 *  Approved-only pages wrap themselves in PrGuard. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
