import type { Metadata } from "next";
import { indexing } from "../../../lib/site";

export const metadata: Metadata = { title: "Campaigns in Coimbatore - Fusio", description: "Paid and barter campaigns from agencies for Coimbatore creators.", robots: { index: indexing } };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // Google's brand check expects the home page to say what the app does.
  return (<>{children}<p className="muted small">Fusio connects local creators with agencies: browse campaigns, apply and follow your work.</p></>);
}
