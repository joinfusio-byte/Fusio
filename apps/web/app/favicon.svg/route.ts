import { mark } from "../../lib/mark";

export function GET() {
  return new Response(mark, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" } });
}
