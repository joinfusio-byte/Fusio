// Title and summary for link previews (WhatsApp and others). The page itself is a client component, so these live here.
import type { Metadata } from "next";
import { campaigns as samples } from "../../../data";

type Shared = { id: string; title: string; agencyName: string; area: string; minPaise: number; maxPaise: number; payType?: "paid" | "barter" | "mixed"; deadline: string };

const api = (process.env.API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");
// Preview images need a full address. Vercel provides the production one.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3111";
const rupees = (paise: number) => `\u20b9${(paise / 100).toLocaleString("en-IN")}`;

/** Asks as a signed-out visitor, so only what anyone may see can appear in a preview. */
async function read<T>(path: string): Promise<T | undefined> {
  try {
    const res = await fetch(`${api}${path}`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    return res.ok ? ((await res.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}

async function find(slug: string) {
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(slug)) return read<Shared>(`/campaigns/${slug}`);
  // A campaign named like a sample one has a word address instead of its id.
  const title = samples.find((s) => s.slug === slug)?.title;
  return title ? (await read<{ items: Shared[] }>("/campaigns?limit=50"))?.items.find((c) => c.title === title) : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await find((await params).slug);
  if (!c) return {};
  const cash = `${rupees(c.minPaise)}-${rupees(c.maxPaise)}`;
  const pay = c.payType === "barter" ? "Barter" : c.payType === "mixed" ? `${cash} plus barter` : cash;
  const deadline = new Date(c.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  const title = `${c.title} - Fusio`;
  const description = `${pay} | ${c.area} | ${c.agencyName} | Apply by ${deadline}`;
  return { metadataBase: new URL(site), title, description, openGraph: { title, description, siteName: "Fusio", type: "website", images: ["/icon-512.png"] } };
}

export default function CampaignLayout({ children }: { children: React.ReactNode }) {
  return children;
}
