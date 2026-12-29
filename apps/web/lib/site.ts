// Public pages ask not to be listed until SEARCH_INDEXING=1 is set in the web project, at launch.
export const indexing = process.env.SEARCH_INDEXING === "1";
// Full addresses for previews and the sitemap. Vercel provides the production one.
export const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3111";
