export function readEnv(source: Record<string, string | undefined>) {
  // A Vercel deployment counts as production even if NODE_ENV was not set.
  const NODE_ENV = source.NODE_ENV ?? (source.VERCEL ? "production" : "development");
  if (!["development", "test", "production"].includes(NODE_ENV)) throw new Error("NODE_ENV must be development, test or production");
  const PORT = Number(source.PORT ?? 4000);
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error("PORT must be 1-65535");
  const DEV_LOGIN = source.DEV_LOGIN === "1";
  // Deliberately checks the raw value: an unset NODE_ENV must not switch the stand-in login on.
  if (DEV_LOGIN && source.NODE_ENV !== "development" && source.NODE_ENV !== "test") throw new Error("DEV_LOGIN needs NODE_ENV set to development or test");
  const SUPABASE_URL = source.SUPABASE_URL?.trim().replace(/\/+$/, "") || undefined;
  // Login keys are fetched from this address, so only this computer may use plain http.
  if (SUPABASE_URL && !/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:|$))/.test(SUPABASE_URL)) throw new Error("SUPABASE_URL must start with https://");
  return { NODE_ENV, PORT, DEV_LOGIN, SUPABASE_URL };
}
