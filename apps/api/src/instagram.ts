// Meta's official login (Instagram API with Unified Login). Nothing is scraped. Tokens and secrets are never logged.
import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const GRAPH = "https://graph.facebook.com/v26.0";
const REQUIRED = ["META_APP_ID", "META_APP_SECRET", "META_LOGIN_CONFIG_ID", "INSTAGRAM_REDIRECT_URI", "INSTAGRAM_TOKEN_KEY"] as const;

/** The saved access no longer works, so the creator has to connect again. */
export class AccessLost extends Error {}

export function instagramSetup(source: Record<string, string | undefined>) {
  const value = (name: (typeof REQUIRED)[number]) => source[name]?.trim() ?? "";
  const key = Buffer.from(value("INSTAGRAM_TOKEN_KEY"), "base64");
  // Names only, never values: this goes to the admin screen.
  const missing: string[] = REQUIRED.filter((name) => !value(name) || (name === "INSTAGRAM_TOKEN_KEY" && key.length !== 32));
  const redirectUri = value("INSTAGRAM_REDIRECT_URI") || null;
  if (missing.length) return { missing, redirectUri, client: undefined };

  const appId = value("META_APP_ID"), secret = value("META_APP_SECRET");
  const sign = (text: string) => createHmac("sha256", key).update(`state:${text}`).digest("base64url");

  async function get<T>(path: string, params: Record<string, string>): Promise<T> {
    const res = await fetch(`${GRAPH}${path}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(8000) });
    const data = (await res.json()) as T & { error?: { code?: number } };
    if (data.error?.code === 190) throw new AccessLost();
    if (!res.ok || data.error) throw new Error("Instagram request failed");
    return data;
  }
  const auth = (token: string) => ({ access_token: token, appsecret_proof: createHmac("sha256", secret).update(token).digest("hex") });

  const client = {
    /** The state ties Meta's answer to the signed-in creator for 10 minutes. */
    loginUrl(userId: string) {
      const body = `${userId}.${Date.now() + 600_000}`;
      return `https://www.facebook.com/dialog/oauth?${new URLSearchParams({ client_id: appId, config_id: value("META_LOGIN_CONFIG_ID"), redirect_uri: redirectUri!, response_type: "code", prompt: "login", state: `${body}.${sign(body)}` })}`;
    },
    stateFor(userId: string, state: string) {
      const [who, until, mac] = state.split(".");
      const expected = Buffer.from(sign(`${who}.${until}`)), given = Buffer.from(mac ?? "");
      return who === userId && Number(until) > Date.now() && given.length === expected.length && timingSafeEqual(given, expected);
    },
    async token(code: string) {
      const data = await get<{ access_token: string; expires_in?: number }>("/oauth/access_token", { client_id: appId, client_secret: secret, code });
      return { token: data.access_token, expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : null };
    },
    async accounts(token: string) {
      return (await get<{ data: { id: string; username: string }[] }>("/me/assigned_instagram_accounts", { fields: "id,username", ...auth(token) })).data;
    },
    /** Followers now; average views of up to 12 recent reels; likes and comments of up to 12 recent posts per follower. */
    async figures(token: string, igId: string) {
      const id = encodeURIComponent(igId);
      const [user, media] = await Promise.all([
        get<{ followers_count: number }>(`/${id}`, { fields: "followers_count", ...auth(token) }),
        get<{ data: { id: string; media_product_type?: string; like_count?: number; comments_count?: number }[] }>(`/${id}/media`, { fields: "id,media_product_type,like_count,comments_count", limit: "30", ...auth(token) }),
      ]);
      const followers = user.followers_count;
      const reels = media.data.filter((m) => m.media_product_type === "REELS").slice(0, 12);
      const views = await Promise.all(reels.map((m) => get<{ data: { values: { value: number }[] }[] }>(`/${encodeURIComponent(m.id)}/insights`, { metric: "views", ...auth(token) })
        .then((r) => r.data[0]?.values[0]?.value, (e) => { if (e instanceof AccessLost) throw e; return undefined; })));
      const seen = views.filter((n): n is number => typeof n === "number");
      // Posts with hidden likes are left out rather than counted as zero.
      const posts = media.data.filter((m) => typeof m.like_count === "number").slice(0, 12);
      const reactions = posts.reduce((sum, m) => sum + m.like_count! + (m.comments_count ?? 0), 0);
      const average = (total: number, count: number) => (count ? total / count : null);
      const perPost = average(reactions, posts.length);
      const avgViews = average(seen.reduce((a, b) => a + b, 0), seen.length);
      return {
        followers,
        avgViews: avgViews === null ? null : Math.round(avgViews),
        engagementRate: perPost === null || !followers ? null : Math.min(100, Math.round((perPost / followers) * 1000) / 10),
      };
    },
    seal(token: string) {
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      const data = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
      return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
    },
    open(sealed: string) {
      // A changed key or damaged value means the creator has to connect again.
      try {
        const [iv, tag, data] = sealed.split(".").map((part) => Buffer.from(part, "base64url"));
        const decipher = createDecipheriv("aes-256-gcm", key, iv!, { authTagLength: 16 });
        decipher.setAuthTag(tag!);
        return Buffer.concat([decipher.update(data!), decipher.final()]).toString("utf8");
      } catch {
        throw new AccessLost();
      }
    },
  };
  return { missing, redirectUri, client };
}
export type InstagramSetup = ReturnType<typeof instagramSetup>;
