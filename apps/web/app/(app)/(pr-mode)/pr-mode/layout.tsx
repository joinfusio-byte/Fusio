import type { Metadata } from "next";
import "../../../../features/business/screens.css";
import "../../../../features/pr-role/pr-role.css";

export const metadata: Metadata = { title: "PR mode - Fusio", robots: { index: false } };

/** No guard here: /pr-mode/request must stay reachable before approval.
 *  Approved-only pages wrap themselves in PrGuard. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="bzs col">{children}</div>;
}
