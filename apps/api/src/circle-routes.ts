// Circle routes. Permissions are checked in @fusio/db.
import * as circles from "@fusio/db/circles";
import { addCirclePost } from "@fusio/db/community";
import { circleInput, idSchema, postInput } from "@fusio/types";
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Req } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import type { Context } from "./context.js";
import { ApiError } from "./errors.js";
import { CONTEXT, database, once, parse, signedIn } from "./routes.js";

const id = (value: string) => {
  if (!idSchema.safeParse(value).success) throw new ApiError(404, "NOT_FOUND", "Not found.");
  return value;
};

@Controller()
export class CircleController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  @Get("circles") list(@Req() req: IncomingMessage) {
    return circles.list(database(this.context), this.context.userFor(req.headers));
  }
  @Get("circles/:slug") view(@Req() req: IncomingMessage, @Param("slug") slug: string) {
    return circles.view(database(this.context), this.context.userFor(req.headers), slug);
  }
  @Post("circles/:id/join") @HttpCode(200) join(@Req() req: IncomingMessage, @Param("id") circleId: string) {
    const { db, userId } = signedIn(this.context, req);
    return circles.join(db, userId, id(circleId));
  }
  @Delete("circles/:id/join") leave(@Req() req: IncomingMessage, @Param("id") circleId: string) {
    const { db, userId } = signedIn(this.context, req);
    return circles.leave(db, userId, id(circleId));
  }
  @Post("circles/:id/posts") add(@Req() req: IncomingMessage, @Param("id") circleId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const target = id(circleId), post = parse(postInput, body);
    return once({ db, userId }, req, body, async () => {
      await addCirclePost(db, userId, target, post.type, post.body);
      return { ok: true };
    });
  }
  @Get("campaigns/:id/circles") targets(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return circles.targets(db, userId, id(campaignId));
  }
  @Post("admin/circles") @HttpCode(200) create(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return circles.create(db, userId, parse(circleInput, body));
  }
  @Delete("admin/circles/:id") remove(@Req() req: IncomingMessage, @Param("id") circleId: string) {
    const { db, userId } = signedIn(this.context, req);
    return circles.remove(db, userId, id(circleId));
  }
}
