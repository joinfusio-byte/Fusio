// Checks Supabase access tokens against the project's public signing keys. No secret is needed.
import { createRemoteJWKSet, jwtVerify } from "jose";

export function tokenVerifier(supabaseUrl: string) {
  const issuer = `${supabaseUrl}/auth/v1`;
  const keys = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));
  return async (token: string): Promise<{ id: string; name: string } | null> => {
    try {
      const { payload } = await jwtVerify(token, keys, { issuer, audience: "authenticated", algorithms: ["ES256", "RS256"], requiredClaims: ["sub", "exp"] });
      if (payload.is_anonymous === true || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.sub!)) return null;
      const meta = payload.user_metadata as { full_name?: unknown } | undefined;
      // Agencies see this name, so the email address is never used for it.
      return { id: payload.sub!, name: typeof meta?.full_name === "string" && meta.full_name.trim() ? meta.full_name.trim().slice(0, 80) : "New user" };
    } catch (error) {
      // Name only, so that no token is logged.
      console.warn(JSON.stringify({ level: "warn", message: "Sign-in token not accepted", name: error instanceof Error ? error.name : "unknown" }));
      return null;
    }
  };
}
