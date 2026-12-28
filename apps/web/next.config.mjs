// Local development only: /api goes to the API on this computer. Replace before deploying (step 5).
// Set only by `pnpm web:supabase`, which reads the root .env. These two values are public.
const supabaseUrl = process.env.SUPABASE_URL ?? "";
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
if (supabaseKey.startsWith("sb_secret_")) throw new Error("SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the publishable key.");

export default {
  env: { NEXT_PUBLIC_SUPABASE_URL: supabaseUrl, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabaseKey },
  transpilePackages: ["@fusio/ui"],
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ] }],
  rewrites: async () => [{ source: "/api/:path*", destination: "http://127.0.0.1:4000/:path*" }],
};
