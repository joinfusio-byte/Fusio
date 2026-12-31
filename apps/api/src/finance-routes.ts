// Money records: agency invoices, agency finance and brand growth. Permissions live in @fusio/db.
import { agencyFinance, brandGrowth, cancelAgencyInvoice, createAgencyInvoice, listAgencyInvoices, markAgencyInvoicePaid } from "@fusio/db/finance";
import { agencyInvoiceInput, idSchema } from "@fusio/types";
import { Body, Controller, Get, HttpCode, Inject, Param, Post, Query, Req } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import type { Context } from "./context.js";
import { ApiError } from "./errors.js";
import { CONTEXT, once, parse, signedIn } from "./routes.js";

const id = (value: string) => {
  if (!idSchema.safeParse(value).success) throw new ApiError(404, "NOT_FOUND", "Not found.");
  return value;
};
const optionalId = (value: unknown) => (typeof value === "string" && value ? id(value) : undefined);

@Controller()
export class FinanceController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  @Get("agency/invoices") invoices(@Req() req: IncomingMessage, @Query("agencyId") agencyId?: string) {
    const { db, userId } = signedIn(this.context, req);
    return listAgencyInvoices(db, userId, optionalId(agencyId));
  }
  @Post("agency/invoices") create(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const fields = parse(agencyInvoiceInput, body);
    return once({ db, userId }, req, body, () => createAgencyInvoice(db, userId, fields));
  }
  @Post("agency/invoices/:id/cancel") @HttpCode(200) cancel(@Req() req: IncomingMessage, @Param("id") invoiceId: string) {
    const { db, userId } = signedIn(this.context, req);
    return cancelAgencyInvoice(db, userId, id(invoiceId));
  }
  @Post("agency/invoices/:id/paid") @HttpCode(200) paid(@Req() req: IncomingMessage, @Param("id") invoiceId: string) {
    const { db, userId } = signedIn(this.context, req);
    return markAgencyInvoicePaid(db, userId, id(invoiceId));
  }
  @Get("agency/finance") finance(@Req() req: IncomingMessage, @Query("agencyId") agencyId?: string) {
    const { db, userId } = signedIn(this.context, req);
    return agencyFinance(db, userId, optionalId(agencyId));
  }
  @Get("brand/growth") growth(@Req() req: IncomingMessage, @Query("brandId") brandId?: string) {
    const { db, userId } = signedIn(this.context, req);
    return brandGrowth(db, userId, optionalId(brandId));
  }
}
