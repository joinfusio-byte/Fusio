// Approved-PR role routes. Permissions are checked in @fusio/db/pr-role:
// only creators request, only approved PRs act, only admins review, only the
// creator decides their own consent, agencies see only lists sent to them.
// PR campaigns are circle-only; there is no public/Discover route for them.
import * as prRole from "@fusio/db/pr-role";
import {
  idSchema, prCampaignInput, prCampaignPatch, prConsentDecisionInput, prRoleListQuery,
  prRoleRequestInput, prRoleReviewInput, prShortlistInput, prShortlistPatch,
  prShortlistRowInput, prShortlistRowPatch, statusInput,
} from "@fusio/types";
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Patch, Post, Query, Req } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import type { Context } from "./context.js";
import { ApiError } from "./errors.js";
import { CONTEXT, once, parse, signedIn } from "./routes.js";

const id = (value: string) => {
  if (!idSchema.safeParse(value).success) throw new ApiError(404, "NOT_FOUND", "Not found.");
  return value;
};

@Controller("pr-role")
export class PrRoleController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  private who(req: IncomingMessage) { return signedIn(this.context, req); }

  @Get("status") status(@Req() req: IncomingMessage) {
    const { db, userId } = this.who(req);
    return prRole.myStatus(db, userId);
  }
  @Post("request") request(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = this.who(req);
    return prRole.requestRole(db, userId, parse(prRoleRequestInput, body));
  }
  @Get("admin/requests") adminList(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = this.who(req);
    return prRole.adminList(db, userId, parse(prRoleListQuery, query).status);
  }
  @Post("admin/requests/:userId/review") @HttpCode(200)
  adminReview(@Req() req: IncomingMessage, @Param("userId") target: string, @Body() body: unknown) {
    const { db, userId } = this.who(req);
    const input = parse(prRoleReviewInput, body);
    return prRole.adminReview(db, userId, id(target), input.decision, input.reason);
  }

  // PR campaigns: circle-only, managed by their PR owner.
  @Post("campaigns") createCampaign(@Req() req: IncomingMessage, @Body() body: unknown) {
    const who = this.who(req);
    const fields = parse(prCampaignInput, body);
    return once(who, req, body, () => prRole.createPrCampaign(who.db, who.userId, fields));
  }
  @Get("campaigns") listCampaigns(@Req() req: IncomingMessage) {
    const { db, userId } = this.who(req);
    return prRole.listPrCampaigns(db, userId);
  }
  @Get("campaigns/:id") getCampaign(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = this.who(req);
    return prRole.getPrCampaign(db, userId, id(campaignId));
  }
  @Patch("campaigns/:id") updateCampaign(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = this.who(req);
    return prRole.updatePrCampaign(db, userId, id(campaignId), parse(prCampaignPatch, body));
  }
  @Post("campaigns/:id/publish") @HttpCode(200) publish(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = this.who(req);
    return prRole.publishPrCampaign(db, userId, id(campaignId));
  }
  @Post("campaigns/:id/pause") @HttpCode(200) pause(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = this.who(req);
    return prRole.pausePrCampaign(db, userId, id(campaignId));
  }
  @Post("campaigns/:id/resume") @HttpCode(200) resume(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = this.who(req);
    return prRole.resumePrCampaign(db, userId, id(campaignId));
  }
  @Post("campaigns/:id/close") @HttpCode(200) close(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = this.who(req);
    return prRole.closePrCampaign(db, userId, id(campaignId));
  }
  @Get("campaigns/:id/applications") applicants(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = this.who(req);
    return prRole.prApplicants(db, userId, id(campaignId));
  }
  @Patch("campaigns/:id/applications/:applicationId") applicationStatus(
    @Req() req: IncomingMessage, @Param("id") campaignId: string, @Param("applicationId") applicationId: string, @Body() body: unknown,
  ) {
    const { db, userId } = this.who(req);
    const input = parse(statusInput, body);
    return prRole.prApplicationStatus(db, userId, id(campaignId), id(applicationId), input.status, input.reason);
  }

  // Shortlists the PR owns.
  @Post("shortlists") createShortlist(@Req() req: IncomingMessage, @Body() body: unknown) {
    const who = this.who(req);
    const fields = parse(prShortlistInput, body);
    return once(who, req, body, () => prRole.createShortlist(who.db, who.userId, fields));
  }
  @Get("shortlists") listShortlists(@Req() req: IncomingMessage) {
    const { db, userId } = this.who(req);
    return prRole.listShortlists(db, userId);
  }
  @Get("commission") commission(@Req() req: IncomingMessage) {
    const { db, userId } = this.who(req);
    return prRole.commissionTotals(db, userId);
  }
  @Get("shortlists/:id") getShortlist(@Req() req: IncomingMessage, @Param("id") shortlistId: string) {
    const { db, userId } = this.who(req);
    return prRole.getShortlist(db, userId, id(shortlistId));
  }
  @Patch("shortlists/:id") updateShortlist(@Req() req: IncomingMessage, @Param("id") shortlistId: string, @Body() body: unknown) {
    const { db, userId } = this.who(req);
    return prRole.updateShortlist(db, userId, id(shortlistId), parse(prShortlistPatch, body));
  }
  @Delete("shortlists/:id") deleteShortlist(@Req() req: IncomingMessage, @Param("id") shortlistId: string) {
    const { db, userId } = this.who(req);
    return prRole.deleteShortlist(db, userId, id(shortlistId));
  }
  @Post("shortlists/:id/rows") addRow(@Req() req: IncomingMessage, @Param("id") shortlistId: string, @Body() body: unknown) {
    const { db, userId } = this.who(req);
    return prRole.addShortlistRow(db, userId, id(shortlistId), parse(prShortlistRowInput, body));
  }
  @Patch("shortlists/:id/rows/:rowId") updateRow(
    @Req() req: IncomingMessage, @Param("id") shortlistId: string, @Param("rowId") rowId: string, @Body() body: unknown,
  ) {
    const { db, userId } = this.who(req);
    return prRole.updateShortlistRow(db, userId, id(shortlistId), id(rowId), parse(prShortlistRowPatch, body));
  }
  @Delete("shortlists/:id/rows/:rowId") removeRow(@Req() req: IncomingMessage, @Param("id") shortlistId: string, @Param("rowId") rowId: string) {
    const { db, userId } = this.who(req);
    return prRole.removeShortlistRow(db, userId, id(shortlistId), id(rowId));
  }
  @Post("shortlists/:id/rows/:rowId/consent-request") @HttpCode(200)
  requestConsent(@Req() req: IncomingMessage, @Param("id") shortlistId: string, @Param("rowId") rowId: string) {
    const { db, userId } = this.who(req);
    return prRole.requestConsent(db, userId, id(shortlistId), id(rowId));
  }
  @Post("shortlists/:id/send") @HttpCode(200) send(@Req() req: IncomingMessage, @Param("id") shortlistId: string) {
    const { db, userId } = this.who(req);
    return prRole.sendShortlist(db, userId, id(shortlistId));
  }
  @Get("shortlists/:id/export") exportCsv(@Req() req: IncomingMessage, @Param("id") shortlistId: string) {
    const { db, userId } = this.who(req);
    return prRole.exportShortlistCsv(db, userId, id(shortlistId));
  }

  // The creator's own consent decisions.
  @Get("consents") myConsents(@Req() req: IncomingMessage) {
    const { db, userId } = this.who(req);
    return prRole.myConsents(db, userId);
  }
  @Post("consents/:rowId/decide") @HttpCode(200)
  decideConsent(@Req() req: IncomingMessage, @Param("rowId") rowId: string, @Body() body: unknown) {
    const { db, userId } = this.who(req);
    const input = parse(prConsentDecisionInput, body);
    return prRole.decideConsent(db, userId, id(rowId), input.decision, input.paymentDetails);
  }

  // Agencies: only shortlists sent to an agency they belong to.
  @Get("agency/shortlists") agencyShortlists(@Req() req: IncomingMessage, @Query("agencyId") agencyId?: string) {
    const { db, userId } = this.who(req);
    return prRole.agencyShortlists(db, userId, agencyId ? id(agencyId) : undefined);
  }
  @Get("agency/shortlists/:id") agencyShortlist(@Req() req: IncomingMessage, @Param("id") shortlistId: string) {
    const { db, userId } = this.who(req);
    return prRole.agencyShortlist(db, userId, id(shortlistId));
  }
}
