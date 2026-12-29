import type { MetadataRoute } from "next";
import { indexing, site } from "../lib/site";

export const dynamic = "force-dynamic";

const api = (process.env.API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");

/** Empty until listing is switched on. Only campaigns a signed-out visitor can see, up to 500. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexing) return [];
  const paths = ["/home", "/discover", "/privacy", "/terms"];
  let cursor: string | null = null;
  try {
    for (let page = 0; page < 10 && (page === 0 || cursor); page++) {
      const res: Response = await fetch(`${api}/campaigns?limit=50${cursor ? `&cursor=${cursor}` : ""}`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
      if (!res.ok) break;
      const list = (await res.json()) as { items: { id: string }[]; nextCursor: string | null };
      paths.push(...list.items.map((c) => `/campaigns/${c.id}`));
      cursor = list.nextCursor;
    }
  } catch {
    // The fixed pages are still listed when the API cannot be reached.
  }
  return paths.map((path) => ({ url: `${site}${path}` }));
}
