// Photos live in a private Cloudflare R2 bucket. The browser gets short-lived signed links (AWS Signature Version 4).
import { createHash, createHmac } from "node:crypto";

const sha = (value: string) => createHash("sha256").update(value).digest("hex");
const hmac = (key: string | Buffer, value: string) => createHmac("sha256", key).update(value).digest();
const encode = (value: string) => encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

type Link = { method: string; host: string; path: string; accessKeyId: string; secret: string; region: string; expires: number; headers?: Record<string, string>; now?: Date };
export function presign({ method, host, path, accessKeyId, secret, region, expires, headers = {}, now = new Date() }: Link) {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = stamp.slice(0, 8);
  const scope = `${day}/${region}/s3/aws4_request`;
  const signed: Record<string, string> = { ...headers, host };
  const names = Object.keys(signed).sort();
  const uri = path.split("/").map(encode).join("/");
  const query = Object.entries({ "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${accessKeyId}/${scope}`, "X-Amz-Date": stamp, "X-Amz-Expires": String(expires), "X-Amz-SignedHeaders": names.join(";") })
    .map(([k, v]) => `${encode(k)}=${encode(v)}`).sort().join("&");
  const request = [method, uri, query, names.map((n) => `${n}:${signed[n]}\n`).join(""), names.join(";"), "UNSIGNED-PAYLOAD"].join("\n");
  const key = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), region), "s3"), "aws4_request");
  const signature = hmac(key, ["AWS4-HMAC-SHA256", stamp, scope, sha(request)].join("\n")).toString("hex");
  return `https://${host}${uri}?${query}&X-Amz-Signature=${signature}`;
}

export const PHOTO_MAX_BYTES = 500_000;
export const PROOF_MAX_BYTES = 5_000_000;
const NAMES = ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"] as const;

/** Undefined when none of the R2 settings is present, so photos are simply off. A partial set is a mistake. */
export function photoStore(source: Record<string, string | undefined>) {
  const [account, accessKeyId, secret, bucket] = NAMES.map((n) => source[n]?.trim() ?? "");
  const missing = NAMES.filter((n) => !source[n]?.trim());
  if (missing.length === NAMES.length) return undefined;
  if (missing.length) throw new Error(`Photo storage is missing ${missing.join(", ")}`);
  const link = (method: string, key: string, expires: number, headers?: Record<string, string>) =>
    presign({ method, host: `${account}.r2.cloudflarestorage.com`, path: `/${bucket}/${key}`, accessKeyId: accessKeyId!, secret: secret!, region: "auto", expires, headers });
  return {
    /** The size and type are signed, so the link accepts only a JPEG of exactly that many bytes. */
    uploadUrl: (key: string, size: number, contentType = "image/jpeg") => link("PUT", key, 300, { "content-length": String(size), "content-type": contentType }),
    viewUrl: (key: string, expires = 3600) => link("GET", key, expires),
    async exists(key: string) {
      return (await fetch(link("HEAD", key, 60), { method: "HEAD" })).ok;
    },
    async remove(key: string) {
      const res = await fetch(link("DELETE", key, 60), { method: "DELETE" });
      if (!res.ok && res.status !== 404) throw new Error("Photo removal failed");
    },
  };
}
export type Photos = NonNullable<ReturnType<typeof photoStore>>;
