import { NextResponse, type NextRequest } from "next/server";

// Each page gets its own random value (nonce), and only scripts carrying it run. Next.js reads it from the request header.
// Styles still allow inline ones, because the screens use style attributes.
function policy(nonce: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Google's sign-in button needs its own address allowed, only when it is switched on.
  const google = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === "1" ? " https://accounts.google.com/gsi/" : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    // Without this the service worker would follow script-src and be refused.
    "worker-src 'self'",
    `style-src 'self' 'unsafe-inline'${google && `${google}style`}`, `frame-src 'self'${google}`, "img-src 'self' data: https://*.r2.cloudflarestorage.com", "font-src 'self'",
    // Photos go straight between the browser and the private R2 bucket.
    `connect-src 'self' https://*.r2.cloudflarestorage.com${supabaseUrl ? ` ${new URL(supabaseUrl).origin}` : ""}${google}`,
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join("; ");
}

export function proxy(request: NextRequest) {
  // Not set in development, which needs eval.
  if (process.env.NODE_ENV !== "production") return NextResponse.next();
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = policy(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

// The API (passed on by next.config.mjs) and built files are left alone.
export const config = { matcher: ["/((?!api/|_next/static|_next/image).*)"] };
