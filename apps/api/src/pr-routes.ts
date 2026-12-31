// Legacy agency-invited PR sheet routes, kept for existing invites/data.
// The approved-PR role for creators is pr-role-routes.ts. Permissions: @fusio/db/pr.
import { isPr } from "@fusio/db/applications";
import * as pr from "@fusio/db/pr";
import { isApprovedPr } from "@fusio/db/pr-role";
import { idSchema, joinInput, prLookup, prReview, prRowInput, prRowPatch, prTerms, prToggle } from "@fusio/types";
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Patch, Post, Put, Query, Req } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import type { Context } from "./context.js";
import { ApiError } from "./errors.js";
import { CONTEXT, parse, signedIn } from "./routes.js";

const id = (value: string) => {
  if (!idSchema.safeParse(value).success) throw new ApiError(404, "NOT_FOUND", "Not found.");
  return value;
};

@Controller("pr")
export class PrController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  @Get() async mine(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return { ...(await pr.mine(db, userId)), isPr: await isPr(db, userId), isApprovedPr: await isApprovedPr(db, userId) };
  }
  @Post("accept") @HttpCode(200) accept(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return pr.accept(db, userId, parse(joinInput, body).token);
  }
}

@Controller("campaigns/:id/pr")
export class PrSheetController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  private who(req: IncomingMessage, campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return [db, userId, id(campaignId)] as const;
  }
  @Get() sheet(@Req() req: IncomingMessage, @Param("id") c: string) { return pr.sheet(...this.who(req, c)); }
  @Put() toggle(@Req() req: IncomingMessage, @Param("id") c: string, @Body() body: unknown) { return pr.setPr(...this.who(req, c), parse(prToggle, body).on); }
  @Post("invite") invite(@Req() req: IncomingMessage, @Param("id") c: string, @Body() body: unknown) { return pr.invite(...this.who(req, c), parse(prTerms, body)); }
  @Patch("assignment") terms(@Req() req: IncomingMessage, @Param("id") c: string, @Body() body: unknown) { return pr.setTerms(...this.who(req, c), parse(prTerms, body)); }
  @Delete("assignment") remove(@Req() req: IncomingMessage, @Param("id") c: string) { return pr.removePr(...this.who(req, c)); }
  @Get("lookup") lookup(@Req() req: IncomingMessage, @Param("id") c: string, @Query() query: unknown) { return pr.lookup(...this.who(req, c), parse(prLookup, query).instagram); }
  @Get("export") export(@Req() req: IncomingMessage, @Param("id") c: string) { return pr.exportCsv(...this.who(req, c)); }
  @Post("rows") add(@Req() req: IncomingMessage, @Param("id") c: string, @Body() body: unknown) { return pr.addRow(...this.who(req, c), parse(prRowInput, body)); }
  @Patch("rows/:rowId") update(@Req() req: IncomingMessage, @Param("id") c: string, @Param("rowId") row: string, @Body() body: unknown) { return pr.updateRow(...this.who(req, c), id(row), parse(prRowPatch, body)); }
  @Delete("rows/:rowId") drop(@Req() req: IncomingMessage, @Param("id") c: string, @Param("rowId") row: string) { return pr.removeRow(...this.who(req, c), id(row)); }
  @Patch("rows/:rowId/review") review(@Req() req: IncomingMessage, @Param("id") c: string, @Param("rowId") row: string, @Body() body: unknown) { return pr.review(...this.who(req, c), id(row), parse(prReview, body)); }
  @Post("send") @HttpCode(200) send(@Req() req: IncomingMessage, @Param("id") c: string) { return pr.send(...this.who(req, c)); }
  @Post("confirm") @HttpCode(200) confirm(@Req() req: IncomingMessage, @Param("id") c: string) { return pr.confirm(...this.who(req, c)); }
}
