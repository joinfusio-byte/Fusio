import type { IncomingHttpHeaders } from "node:http";
import type { me } from "@fusio/db/campaigns";
import { ensureUser } from "@fusio/db/campaigns";
import { hit, saveError } from "@fusio/db/ops";
import { tokenVerifier } from "./auth.js";
import { readEnv } from "./env.js";
import { type InstagramSetup, instagramSetup } from "./instagram.js";
import { type Photos, photoStore } from "./storage.js";

export interface Context {
  /** null until a database is configured. */
  db: Parameters<typeof me>[0] | null;
  /** The signed-in user, from a verified source only. */
  userFor(headers: IncomingHttpHeaders): string | null;
  close(): Promise<void>;
  /** Absent until photo storage is configured. */
  photos?: Photos;
  /** The official Instagram connection; its client is absent until every setting is in place. */
  instagram?: InstagramSetup;
  /** Shared request count for the rate limit. */
  hit?(key: string, window: number): Promise<number>;
  /** Keeps a record of a server error. */
  report?(event: { requestId: string; name: string; path: string }): Promise<void>;
  /** True when the signed-in user may only read. Set after prepare. */
  suspended?(headers: IncomingHttpHeaders): boolean;
  /** Checks the request's token before userFor is asked. */
  prepare?(headers: IncomingHttpHeaders): Promise<void>;
}

/** What runs without the stand-in login: no database, nobody signed in. */
export const noContext: Context = { db: null, userFor: () => null, close: async () => {} };

/** Stand-in login, on DATABASE_URL if set and otherwise on in-memory sample data. Refuses to start outside development and test. */
export async function devContext(source: Record<string, string | undefined>, demo = false): Promise<Context> {
  if (!readEnv(source).DEV_LOGIN) throw new Error("devContext needs DEV_LOGIN=1");
  const { createLocalDb, localUsers } = await import("@fusio/db/local");
  const url = source.DATABASE_URL;
  const { db, close } = url ? await (await import("@fusio/db/remote")).connect(url) : await createLocalDb(demo);
  const userFor: Context["userFor"] = (headers) => {
    const name = headers["x-dev-user"];
    return typeof name === "string" && Object.hasOwn(localUsers, name) ? localUsers[name]! : null;
  };
  const readOnly = new WeakSet<IncomingHttpHeaders>();
  return {
    db,
    close,
    photos: photoStore(source),
    instagram: instagramSetup(source),
    userFor,
    // Suspension applies here as it does with real sign-in.
    suspended: (headers) => readOnly.has(headers),
    prepare: async (headers) => {
      const id = userFor(headers);
      if (id && (await ensureUser(db, id, String(headers["x-dev-user"]))) === "suspended") readOnly.add(headers);
    },
  };
}

/** Real sign-in with Supabase Auth. Without DATABASE_URL the data is in memory, which is for development only. */
export async function authContext(source: Record<string, string | undefined>, demo = false): Promise<Context> {
  const { SUPABASE_URL } = readEnv(source);
  if (!SUPABASE_URL) throw new Error("authContext needs SUPABASE_URL");
  const url = source.DATABASE_URL;
  if (!url && source.NODE_ENV !== "development" && source.NODE_ENV !== "test") throw new Error("DATABASE_URL is required");
  const { db, close } = url ? await (await import("@fusio/db/remote")).connect(url) : await (await import("@fusio/db/local")).createLocalDb(demo);
  const verify = tokenVerifier(SUPABASE_URL);
  const signedIn = new WeakMap<IncomingHttpHeaders, string>();
  const readOnly = new WeakSet<IncomingHttpHeaders>();
  return {
    db,
    close,
    photos: photoStore(source),
    instagram: instagramSetup(source),
    hit: (key, window) => hit(db, key, window),
    report: (event) => saveError(db, event),
    suspended: (headers) => readOnly.has(headers),
    userFor: (headers) => signedIn.get(headers) ?? null,
    prepare: async (headers) => {
      const token = /^Bearer (\S+)$/.exec(headers.authorization ?? "")?.[1];
      const user = token ? await verify(token) : null;
      if (!user) return;
      const state = await ensureUser(db, user.id, user.name);
      if (!state) return;
      if (state === "suspended") readOnly.add(headers);
      signedIn.set(headers, user.id);
    },
  };
}