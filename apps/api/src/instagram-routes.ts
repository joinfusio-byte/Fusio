// Connect, sync and disconnect Instagram. A creator can only reach their own connection.
import { assertAdmin, assertCreator, connectInstagram, disconnectInstagram, instagramLink, markReconnect, syncInstagram } from "@fusio/db/instagram";
import { Body, Controller, Delete, Get, HttpCode, Inject, Post, Req } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import type { Context } from "./context.js";
import { ApiError } from "./errors.js";
import { AccessLost } from "./instagram.js";
import { CONTEXT, signedIn } from "./routes.js";

const failed = () => new ApiError(502, "INSTAGRAM_FAILED", "Instagram did not answer. Try again.");
const lost = () => new ApiError(409, "INSTAGRAM_RECONNECT", "Instagram access has ended. Connect again.");
/** Errors from Meta become one plain message. Their text can carry tokens, so it is dropped. */
const fromMeta = <T>(work: Promise<T>) => work.catch((e) => { throw e instanceof AccessLost ? lost() : failed(); });

@Controller()
export class InstagramController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  private client() {
    const client = this.context.instagram?.client;
    if (!client) throw new ApiError(503, "INSTAGRAM_OFF", "Instagram connection is not switched on yet.");
    return client;
  }

  @Get("me/instagram") async status(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    const link = await instagramLink(db, userId);
    return {
      available: !!this.context.instagram?.client,
      connection: link && { username: link.username, followers: link.followers, avgViews: link.avgViews, engagementRate: link.engagementRate, syncedAt: link.syncedAt, needsReconnect: link.needsReconnect },
    };
  }

  @Post("me/instagram/start") @HttpCode(200) async start(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    await assertCreator(db, userId);
    return { url: this.client().loginUrl(userId) };
  }

  @Post("me/instagram/callback") @HttpCode(200) async callback(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await assertCreator(db, userId);
    const client = this.client();
    const { code, state } = (body ?? {}) as { code?: unknown; state?: unknown };
    if (typeof code !== "string" || !code || code.length > 2000 || typeof state !== "string" || !client.stateFor(userId, state)) throw new ApiError(422, "INSTAGRAM_EXPIRED", "That sign-in has expired. Connect again.");
    const { token, expiresAt } = await fromMeta(client.token(code));
    const accounts = await fromMeta(client.accounts(token));
    // With several shared accounts, the one matching the profile's username wins.
    const current = (await instagramLink(db, userId))?.username;
    const account = accounts.find((a) => a.username.toLowerCase() === current?.toLowerCase()) ?? accounts[0];
    if (!account) throw new ApiError(422, "INSTAGRAM_NO_ACCOUNT", "No Instagram Business or Creator account was shared. Connect again and select one.");
    const figures = await fromMeta(client.figures(token, account.id));
    await connectInstagram(db, userId, { igId: account.id, username: account.username, tokenEnc: client.seal(token), tokenExpiresAt: expiresAt }, figures);
    return { ok: true };
  }

  @Post("me/instagram/sync") @HttpCode(200) async sync(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    const client = this.client();
    const link = await instagramLink(db, userId);
    if (!link) throw new ApiError(404, "NOT_FOUND", "Not found.");
    try {
      await syncInstagram(db, userId, await fromMeta((async () => client.figures(client.open(link.tokenEnc), link.igId))()));
    } catch (error) {
      if (error instanceof ApiError && error.code === "INSTAGRAM_RECONNECT") await markReconnect(db, userId);
      throw error;
    }
    return { ok: true };
  }

  // Works even when the connection is switched off, so saved access can always be removed.
  @Delete("me/instagram") async disconnect(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    await disconnectInstagram(db, userId);
    return { ok: true };
  }

  @Get("admin/instagram-setup") async setup(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    await assertAdmin(db, userId);
    const setup = this.context.instagram;
    return { ready: !!setup?.client, missing: setup?.missing ?? [], redirectUri: setup?.redirectUri ?? null };
  }
}
