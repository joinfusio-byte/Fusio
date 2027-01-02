// Set by `pnpm web:supabase` (from the root .env) or in the Vercel project. The two Supabase values are public.
const supabaseUrl = process.env.SUPABASE_URL ?? "";
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
if (supabaseKey.startsWith("sb_secret_")) throw new Error("SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key.");

// The browser calls /api, and Next.js passes it on to the API. Without API_URL that is this computer.
const apiUrl = (process.env.API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");
if (process.env.VERCEL && !(process.env.API_URL && supabaseUrl && supabaseKey)) throw new Error("Set API_URL, SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the Vercel project.");

export default {
  env: { NEXT_PUBLIC_SUPABASE_URL: supabaseUrl, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabaseKey, NEXT_PUBLIC_GOOGLE_SIGNIN: process.env.GOOGLE_SIGNIN ?? "", NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "", NEXT_PUBLIC_EMAIL_SIGNUP: process.env.EMAIL_SIGNUP ?? "" },
  transpilePackages: ["@fusio/ui"],
  poweredByHeader: false,
  // The development badge sits on top of the phone tab bar.
  devIndicators: false,
  // The Content-Security-Policy is set in proxy.ts.
  headers: async () => [{ source: "/:path*", headers: [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ] }],
  rewrites: async () => [{ source: "/api/:path*", destination: `${apiUrl}/:path*` }],
};
