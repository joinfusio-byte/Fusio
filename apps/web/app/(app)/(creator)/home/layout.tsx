import { VisitorNote } from "../../site-footer";
import type { Metadata } from "next";
import { indexing } from "../../../../lib/site";

export const metadata: Metadata = { title: "Campaigns - Fusio", description: "Paid and barter campaigns from agencies and brands for creators.", robots: { index: indexing } };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  // Google's brand check expects the home page to say what the app does.
  return (<>{children}<VisitorNote>Fusio connects local creators with agencies: browse campaigns, apply and follow your work.</VisitorNote></>);
}
