// Set by `pnpm web:supabase` (from the root .env) or in the Vercel project. The two Supabase values are public.
const supabaseUrl = process.env.SUPABASE_URL ?? "";
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
if (supabaseKey.startsWith("sb_secret_")) throw new Error("SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key.");

// The browser calls /api, and Next.js passes it on to the API. Without API_URL that is this computer.
const apiUrl = (process.env.API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");
if (process.env.VERCEL && !(process.env.API_URL && supabaseUrl && supabaseKey)) throw new Error("Set API_URL, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the Vercel project.");

// Next.js needs inline scripts and styles without a per-request nonce. Not set in development, which also needs eval.
const csp = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https://*.r2.cloudflarestorage.com", "font-src 'self'",
  // Photos go straight between the browser and the private R2 bucket.
  `connect-src 'self' https://*.r2.cloudflarestorage.com${supabaseUrl ? ` ${new URL(supabaseUrl).origin}` : ""}`,
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

export default {
  env: { NEXT_PUBLIC_SUPABASE_URL: supabaseUrl, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabaseKey },
  transpilePackages: ["@fusio/ui"],
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: [
    ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ] }],
  rewrites: async () => [{ source: "/api/:path*", destination: `${apiUrl}/:path*` }],
};
