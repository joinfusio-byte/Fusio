// Work Passport, media kit and invoice routes. Permissions are checked in @fusio/db.
import { cancelInvoice, createInvoice, getInvoice, listInvoices } from "@fusio/db/invoices";
import { kitStatus, publicKit, setKit } from "@fusio/db/kit";
import { passport } from "@fusio/db/passport";
import { idSchema, invoiceInput, kitCode } from "@fusio/types";
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post, Req } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import type { Context } from "./context.js";
import { ApiError } from "./errors.js";
import { CONTEXT, database, once, parse, signedIn } from "./routes.js";

const missing = () => new ApiError(404, "NOT_FOUND", "Not found.");
const id = (value: string) => {
  if (!idSchema.safeParse(value).success) throw missing();
  return value;
};

@Controller("me")
export class ToolsController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  @Get("passport") passport(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return passport(db, userId, "creator");
  }
  @Get("kit") kit(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return kitStatus(db, userId);
  }
  @Post("kit") @HttpCode(200) on(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return setKit(db, userId, "on");
  }
  @Post("kit/new") @HttpCode(200) renew(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return setKit(db, userId, "new");
  }
  @Delete("kit") off(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return setKit(db, userId, "off");
  }
  @Get("invoices") invoices(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return listInvoices(db, userId);
  }
  @Get("invoices/:id") invoice(@Req() req: IncomingMessage, @Param("id") invoiceId: string) {
    const { db, userId } = signedIn(this.context, req);
    return getInvoice(db, userId, id(invoiceId));
  }
  @Post("invoices") create(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const fields = parse(invoiceInput, body);
    return once({ db, userId }, req, body, () => createInvoice(db, userId, fields));
  }
  @Post("invoices/:id/cancel") @HttpCode(200) cancel(@Req() req: IncomingMessage, @Param("id") invoiceId: string) {
    const { db, userId } = signedIn(this.context, req);
    return cancelInvoice(db, userId, id(invoiceId));
  }
}

/** Open to anyone with the link. */
@Controller("kits")
export class KitController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  @Get(":code") async view(@Param("code") code: string) {
    if (!kitCode.safeParse(code).success) throw missing();
    const { photoKey, ...kit } = await publicKit(database(this.context), code);
    const { photos } = this.context;
    return { ...kit, photoUrl: photos && photoKey ? photos.viewUrl(photoKey) : null };
  }
}
