import type { IncomingHttpHeaders } from "node:http";
import type { me } from "@fusio/db/campaigns";
import { readEnv } from "./env";

export interface Context {
  /** null until a database is configured. */
  db: Parameters<typeof me>[0] | null;
  /** The signed-in user, from a verified source only. */
  userFor(headers: IncomingHttpHeaders): string | null;
  close(): Promise<void>;
}

/** What runs without the stand-in login: no database, nobody signed in. */
export const noContext: Context = { db: null, userFor: () => null, close: async () => {} };

/** Stand-in login and in-memory sample data. Refuses to start outside development and test. */
export async function devContext(source: Record<string, string | undefined>, demo = false): Promise<Context> {
  if (!readEnv(source).DEV_LOGIN) throw new Error("devContext needs DEV_LOGIN=1");
  const { createLocalDb, localUsers } = await import("@fusio/db/local");
  const { db, close } = await createLocalDb(demo);
  return {
    db,
    close,
    userFor: (headers) => {
      const name = headers["x-dev-user"];
      return typeof name === "string" && Object.hasOwn(localUsers, name) ? localUsers[name]! : null;
    },
  };
}
