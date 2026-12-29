import type { MetadataRoute } from "next";
import { indexing, site } from "../lib/site";

export const dynamic = "force-dynamic";

// Nothing is disallowed: link previews must read shared pages, and pages load their content from /api.
// Pages that should not be listed say so themselves (see app/layout.tsx).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(indexing ? { sitemap: `${site}/sitemap.xml` } : {}) };
}
