// Thin controllers: validate input, identify the user, call the domain service.
import { removeDevice, saveDevice } from "@fusio/db/push";
import { deriveStep, postedInput, pushDevice } from "@fusio/types";
import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Patch, Post, Put, Query, Req } from "@nestjs/common";
import { createHash } from "node:crypto";
import type { IncomingMessage } from "node:http";
import { closeAgency, deleteAccount, exportAccount } from "@fusio/db/account";
import { changeStatus, isPr } from "@fusio/db/applications";
import { myStatus as prRoleStatus } from "@fusio/db/pr-role";
import * as service from "@fusio/db/campaigns";
import * as community from "@fusio/db/community";
import * as content from "@fusio/db/deliverables";
import { claimRequest, finishRequest, releaseRequest } from "@fusio/db/ops";
import { addReview, reportReview } from "@fusio/db/reviews";
import { applyInput, campaignInput, contentInput, reviewInput, campaignPatch, campaignQuery, idSchema, agencyInput, agencyProfileInput, resolveInput, pageQuery, commentInput, featureInput, moderateInput, postInput, reportInput, profileInput, statusInput, voteInput, acceptInput, ratingInput, instagramDecision, adminListQuery, optionInput, limitInput, inviteInput, joinInput, photoInput, rejectAgencyInput, panSeenInput, planInput, assignAgencyInput, assignmentRespondInput, proofInput, proofConfirmInput } from "@fusio/types";
import { acceptInvite, createInvite, removeMember, team } from "@fusio/db/team";
import type { Context } from "./context.js";
import { PHOTO_MAX_BYTES, PROOF_MAX_BYTES } from "./storage.js";
import { ApiError } from "./errors.js";

export const CONTEXT = "CONTEXT";

type Schema<T> = { safeParse(value: unknown): { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } };
export function parse<T>(schema: Schema<T>, value: unknown): T {
  const result = schema.safeParse(value ?? {});
  if (result.success) return result.data;
  const fields = Object.fromEntries(result.error.issues.map((i) => [i.path.join(".") || "request", i.message]));
  throw new ApiError(400, "VALIDATION_FAILED", "Check the highlighted fields.", fields);
}
/** A malformed id gets the same answer as a missing record. */
function id(value: string) {
  if (!idSchema.safeParse(value).success) throw new ApiError(404, "NOT_FOUND", "Not found.");
  return value;
}
export function database(context: Context) {
  if (!context.db) throw new ApiError(503, "NOT_CONFIGURED", "This service is not available yet.");
  return context.db;
}
export function signedIn(context: Context, req: IncomingMessage) {
  const db = database(context);
  const userId = context.userFor(req.headers);
  if (!userId) throw new ApiError(401, "UNAUTHENTICATED", "Sign in first.");
  return { db, userId };
}

/** Runs a create once per retry key. Sending the same key again returns the first answer. */
export async function once<T>({ db, userId }: ReturnType<typeof signedIn>, req: IncomingMessage, body: unknown, work: () => Promise<T>): Promise<T> {
  const key = req.headers["idempotency-key"];
  if (typeof key !== "string" || !idSchema.safeParse(key).success) return work();
  const fingerprint = createHash("sha256").update(JSON.stringify([req.method, req.url, body ?? null])).digest("hex");
  const claim = await claimRequest(db, userId, key, fingerprint);
  if (claim.state === "done") return claim.response as T;
  if (claim.state === "busy") throw new ApiError(409, "REQUEST_IN_PROGRESS", "This may still be saving. Wait a few minutes and check before trying again.");
  if (claim.state === "mismatch") throw new ApiError(422, "KEY_REUSED", "Reload the page and try again.");
  let result: T;
  try {
    result = await work();
  } catch (error) {
    await releaseRequest(db, userId, key).catch(() => {});
    throw error;
  }
  // The work is saved, so a failure here must not turn it into an error.
  await finishRequest(db, userId, key, result).catch(() => {});
  return result;
}

/** Adds the eight-step position so every screen reads the same step. */
const withStep = <T extends { status: string }>(item: T) => ({ ...item, step: deriveStep(item as Parameters<typeof deriveStep>[0]) });
const pageWithSteps = <T extends { status: string }>(page: { items: T[] }) => ({ ...page, items: page.items.map(withStep) });

function photoStorage(context: Context) {
  if (!context.photos) throw new ApiError(503, "PHOTOS_OFF", "Photos are not available yet.");
  return context.photos;
}

/** Deletes files after their records are cleared. A failure is listed in Admin. */
async function dropFiles(context: Context, { removedKeys, ...result }: { ok: boolean; removedKeys: string[] }) {
  for (const key of removedKeys) await context.photos?.remove(key).catch(() => context.report?.({ requestId: key, name: "PhotoNotRemoved", path: "/images" }));
  return result;
}

/** Swaps the stored upload times for short-lived links. */
function withImages<T extends { id: string; agencyId: string | null; coverAt: Date | null; logoAt: Date | null }>({ photos }: Context, { coverAt, logoAt, ...c }: T) {
  return { ...c, coverUrl: photos && coverAt ? photos.viewUrl(service.coverKey(c.id)) : null, logoUrl: photos && logoAt && c.agencyId ? photos.viewUrl(service.logoKey(c.agencyId)) : null };
}

@Controller("me")
export class MeController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Get() async me(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    const found = { ...(await service.me(db, userId)), pr: await isPr(db, userId), prRole: (await prRoleStatus(db, userId)).status };
    const { photos } = this.context;
    const me = { ...found, agencies: found.agencies.map(({ logoAt, ...a }) => ({ ...a, logoUrl: photos && logoAt ? photos.viewUrl(service.logoKey(a.agencyId)) : null })) };
    if (!me.creatorProfile) return { ...me, photos: !!photos };
    const { photoAt, ...profile } = me.creatorProfile;
    return { ...me, photos: !!photos, creatorProfile: { ...profile, photoUrl: photos && photoAt ? photos.viewUrl(service.photoKey(userId)) : null } };
  }
  @Delete() async remove(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    const result = await deleteAccount(db, userId);
    // The account is already gone, so a failed removal is recorded for an admin to clear by hand.
    await this.context.photos?.remove(service.photoKey(userId)).catch(() => this.context.report?.({ requestId: userId, name: "PhotoNotRemoved", path: "/me" }));
    return result;
  }
  @Post("photo/upload") @HttpCode(200) async photoUpload(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const photos = photoStorage(this.context);
    const { size } = parse(photoInput(PHOTO_MAX_BYTES), body);
    await service.requireProfile(db, userId);
    return { url: photos.uploadUrl(service.photoKey(userId), size) };
  }
  @Put("photo") async photoSaved(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    if (!(await photoStorage(this.context).exists(service.photoKey(userId)))) throw new ApiError(422, "PHOTO_MISSING", "The upload did not finish. Try again.");
    return service.setPhoto(db, userId, true);
  }
  @Delete("photo") async photoRemove(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    await photoStorage(this.context).remove(service.photoKey(userId));
    return service.setPhoto(db, userId, false);
  }
  @Get("export") export(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return exportAccount(db, userId);
  }
  @Post("instagram-check") @HttpCode(200) instagramCheck(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return service.requestInstagramCheck(db, userId);
  }
  @Put("creator-profile") profile(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.saveProfile(db, userId, parse(profileInput, body));
  }
  @Get("communities") communities(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return community.myCommunities(db, userId);
  }
  @Get("saved") async saved(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const page = await service.savedList(db, userId, parse(pageQuery, query));
    return { ...page, items: page.items.map((c) => withImages(this.context, c)) };
  }
  @Put("saved/:campaignId") save(@Req() req: IncomingMessage, @Param("campaignId") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.setSaved(db, userId, id(campaignId), true);
  }
  @Delete("saved/:campaignId") unsave(@Req() req: IncomingMessage, @Param("campaignId") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.setSaved(db, userId, id(campaignId), false);
  }
  @Get("deliverables") async deliverables(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return pageWithSteps(await content.myWork(db, userId, parse(pageQuery, query)));
  }
  @Put("push") savePush(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return saveDevice(db, userId, parse(pushDevice, body));
  }
  @Delete("push") removePush(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return removeDevice(db, userId, String((body as { endpoint?: unknown } | undefined)?.endpoint ?? ""));
  }
  @Get("notifications") notifications(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.myNotifications(db, userId, parse(pageQuery, query));
  }
  @Post("notifications/read") @HttpCode(200) read(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return service.readNotifications(db, userId);
  }
  @Post("notifications/:id/read") @HttpCode(200) readOne(@Req() req: IncomingMessage, @Param("id") notificationId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.readNotification(db, userId, id(notificationId));
  }
  @Get("applications") async applications(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return pageWithSteps(await service.myApplications(db, userId, parse(pageQuery, query)));
  }
}

@Controller("campaigns")
export class CampaignsController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Get() async list(@Query() query: unknown) {
    const page = await service.listCampaigns(database(this.context), parse(campaignQuery, query));
    return { ...page, items: page.items.map((c) => withImages(this.context, c)) };
  }
  @Get(":id") async get(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    return withImages(this.context, await service.getCampaign(database(this.context), this.context.userFor(req.headers), id(campaignId)));
  }
  @Patch(":id") update(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.updateDraft(db, userId, id(campaignId), parse(campaignPatch, body));
  }
  @Post(":id/publish") @HttpCode(200) publish(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.publishCampaign(db, userId, id(campaignId));
  }
  @Post(":id/pause") @HttpCode(200) pause(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.pauseCampaign(db, userId, id(campaignId));
  }
  @Post(":id/resume") @HttpCode(200) resume(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.resumeCampaign(db, userId, id(campaignId));
  }
  @Post(":id/close") @HttpCode(200) close(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.closeCampaign(db, userId, id(campaignId));
  }
  @Post(":id/assign") @HttpCode(200) assign(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { agencyId, brandBudgetPaise } = parse(assignAgencyInput, body);
    return service.assignAgency(db, userId, id(campaignId), agencyId, brandBudgetPaise);
  }
  @Post(":id/assignment/respond") @HttpCode(200) respondAssignment(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.respondAssignment(db, userId, id(campaignId), parse(assignmentRespondInput, body).accept);
  }
  @Post(":id/applications") apply(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { quotePaise, ...extra } = parse(applyInput, body);
    return service.apply(db, userId, id(campaignId), quotePaise, undefined, extra);
  }
}

@Controller("agencies/:agencyId/campaigns")
export class AgencyCampaignsController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Get() async list(@Req() req: IncomingMessage, @Param("agencyId") agencyId: string) {
    const { db, userId } = signedIn(this.context, req);
    const { items } = await service.listAgencyCampaigns(db, userId, id(agencyId));
    const { photos } = this.context;
    return { items: items.map(({ coverAt, ...c }) => ({ ...c, coverUrl: photos && coverAt ? photos.viewUrl(service.coverKey(c.id)) : null })) };
  }
  @Post() create(@Req() req: IncomingMessage, @Param("agencyId") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const target = id(agencyId), fields = parse(campaignInput, body);
    return once({ db, userId }, req, body, () => service.createCampaign(db, userId, target, fields));
  }
  @Get(":campaignId/applications") async applicants(@Req() req: IncomingMessage, @Param("agencyId") agencyId: string, @Param("campaignId") campaignId: string, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const page = await service.listApplicants(db, userId, id(agencyId), id(campaignId), parse(pageQuery, query));
    const { photos } = this.context;
    return { ...page, items: page.items.map(({ photoKey, ...a }) => withStep({ ...a, photoUrl: photos && photoKey ? photos.viewUrl(photoKey) : null })) };
  }
}

@Controller("applications/:id")
export class ApplicationsController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Post("deliverables") async submit(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const target = id(applicationId), { url } = parse(contentInput, body);
    return once({ db, userId }, req, body, async () => {
      await content.submitContent(db, userId, target, url);
      return { ok: true };
    });
  }
  @Post("live") @HttpCode(200) async live(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await content.markLive(db, userId, id(applicationId), parse(contentInput, body).url);
    return { ok: true };
  }
  @Post("photo/report") @HttpCode(200) async reportPhoto(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await service.reportPhoto(db, userId, id(applicationId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Post("review/report") @HttpCode(200) async reportReview(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await reportReview(db, userId, id(applicationId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Post("review") review(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { rating, comment } = parse(ratingInput, body);
    return addReview(db, userId, id(applicationId), rating, comment);
  }
  @Post("posted") @HttpCode(200) async posted(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await content.markPosted(db, userId, id(applicationId), parse(postedInput, body).liveUrl);
    return { ok: true };
  }
  @Post("verified") @HttpCode(200) async verified(@Req() req: IncomingMessage, @Param("id") applicationId: string) {
    const { db, userId } = signedIn(this.context, req);
    await content.markVerified(db, userId, id(applicationId));
    return { ok: true };
  }
  @Post("paid") @HttpCode(200) async paid(@Req() req: IncomingMessage, @Param("id") applicationId: string) {
    const { db, userId } = signedIn(this.context, req);
    await content.markPaid(db, userId, id(applicationId));
    return { ok: true };
  }
  @Post("withdraw") @HttpCode(200) async withdraw(@Req() req: IncomingMessage, @Param("id") applicationId: string) {
    const { db, userId } = signedIn(this.context, req);
    await changeStatus(db, userId, id(applicationId), "Withdrawn");
    return { id: applicationId, status: "Withdrawn" };
  }
  @Patch("status") async status(@Req() req: IncomingMessage, @Param("id") applicationId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { status, reason } = parse(statusInput, body);
    await changeStatus(db, userId, id(applicationId), status, reason);
    return { id: applicationId, status };
  }
}

@Controller()
export class DeliverablesController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Get("agencies/:agencyId/deliverables") async list(@Req() req: IncomingMessage, @Param("agencyId") agencyId: string, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return pageWithSteps(await content.agencyWork(db, userId, id(agencyId), parse(pageQuery, query)));
  }
  @Patch("deliverables/:id/review") async review(@Req() req: IncomingMessage, @Param("id") deliverableId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { verdict, note } = parse(reviewInput, body);
    await content.reviewContent(db, userId, id(deliverableId), verdict, note);
    return { ok: true };
  }
}

@Controller()
export class CommunityController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Get("campaigns/:id/community") room(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return community.room(db, userId, id(campaignId));
  }
  @Post("campaigns/:id/join") @HttpCode(200) async join(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    await community.join(db, userId, id(campaignId));
    return { ok: true };
  }
  @Post("campaigns/:id/posts") async add(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const target = id(campaignId), post = parse(postInput, body);
    return once({ db, userId }, req, body, async () => {
      await community.addPost(db, userId, target, post.type, post.body);
      return { ok: true };
    });
  }
  @Post("posts/:id/comments") async comment(@Req() req: IncomingMessage, @Param("id") postId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const target = id(postId), text = parse(commentInput, body).body;
    return once({ db, userId }, req, body, async () => {
      await community.addComment(db, userId, target, text);
      return { ok: true };
    });
  }
  @Post("comments/:id/report") @HttpCode(200) async reportComment(@Req() req: IncomingMessage, @Param("id") commentId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await community.reportComment(db, userId, id(commentId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Delete("comments/:id") async removeComment(@Req() req: IncomingMessage, @Param("id") commentId: string) {
    const { db, userId } = signedIn(this.context, req);
    await community.removeComment(db, userId, id(commentId));
    return { ok: true };
  }
  @Post("posts/:id/report") @HttpCode(200) async report(@Req() req: IncomingMessage, @Param("id") postId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await community.report(db, userId, id(postId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Put("posts/:id/vote") async vote(@Req() req: IncomingMessage, @Param("id") postId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await community.vote(db, userId, id(postId), parse(voteInput, body).value);
    return { ok: true };
  }
  @Patch("comments/:id") async accept(@Req() req: IncomingMessage, @Param("id") commentId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await community.acceptAnswer(db, userId, id(commentId), parse(acceptInput, body).accepted);
    return { ok: true };
  }
  @Post("posts/:id/block") @HttpCode(200) async blockPostAuthor(@Req() req: IncomingMessage, @Param("id") postId: string) {
    const { db, userId } = signedIn(this.context, req);
    await community.blockPostAuthor(db, userId, id(postId));
    return { ok: true };
  }
  @Post("comments/:id/block") @HttpCode(200) async blockCommentAuthor(@Req() req: IncomingMessage, @Param("id") commentId: string) {
    const { db, userId } = signedIn(this.context, req);
    await community.blockCommentAuthor(db, userId, id(commentId));
    return { ok: true };
  }
  @Get("me/blocks") blocks(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return community.myBlocks(db, userId);
  }
  @Delete("me/blocks/:userId") async unblock(@Req() req: IncomingMessage, @Param("userId") blockedId: string) {
    const { db, userId } = signedIn(this.context, req);
    await community.unblock(db, userId, id(blockedId));
    return { ok: true };
  }
  @Patch("posts/:id") async moderate(@Req() req: IncomingMessage, @Param("id") postId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await community.moderate(db, userId, id(postId), parse(moderateInput, body));
    return { ok: true };
  }
}

@Controller()
export class AdminController {
  constructor(@Inject(CONTEXT) private context: Context) {}

  @Delete("agencies/:id") async close(@Req() req: IncomingMessage, @Param("id") agencyId: string) {
    const { db, userId } = signedIn(this.context, req);
    return dropFiles(this.context, await closeAgency(db, userId, id(agencyId)));
  }
  @Post("campaigns/:id/cover/upload") @HttpCode(200) async uploadCover(@Req() req: IncomingMessage, @Param("id") target: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const photos = photoStorage(this.context);
    const { size } = parse(photoInput(PHOTO_MAX_BYTES), body);
    return { url: photos.uploadUrl(await service.imageSlot(db, userId, "cover", id(target), true), size) };
  }
  @Put("campaigns/:id/cover") async savedCover(@Req() req: IncomingMessage, @Param("id") target: string) {
    const { db, userId } = signedIn(this.context, req);
    const key = await service.imageSlot(db, userId, "cover", id(target), true);
    if (!(await photoStorage(this.context).exists(key))) throw new ApiError(422, "PHOTO_MISSING", "The upload did not finish. Try again.");
    return service.setImage(db, userId, "cover", id(target), true);
  }
  @Delete("campaigns/:id/cover") async removeCover(@Req() req: IncomingMessage, @Param("id") target: string) {
    const { db, userId } = signedIn(this.context, req);
    await photoStorage(this.context).remove(await service.imageSlot(db, userId, "cover", id(target), false));
    return service.setImage(db, userId, "cover", id(target), false);
  }
  @Post("agencies/:id/logo/upload") @HttpCode(200) async uploadLogo(@Req() req: IncomingMessage, @Param("id") target: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const photos = photoStorage(this.context);
    const { size } = parse(photoInput(PHOTO_MAX_BYTES), body);
    return { url: photos.uploadUrl(await service.imageSlot(db, userId, "logo", id(target), true), size) };
  }
  @Put("agencies/:id/logo") async savedLogo(@Req() req: IncomingMessage, @Param("id") target: string) {
    const { db, userId } = signedIn(this.context, req);
    const key = await service.imageSlot(db, userId, "logo", id(target), true);
    if (!(await photoStorage(this.context).exists(key))) throw new ApiError(422, "PHOTO_MISSING", "The upload did not finish. Try again.");
    return service.setImage(db, userId, "logo", id(target), true);
  }
  @Delete("agencies/:id/logo") async removeLogo(@Req() req: IncomingMessage, @Param("id") target: string) {
    const { db, userId } = signedIn(this.context, req);
    await photoStorage(this.context).remove(await service.imageSlot(db, userId, "logo", id(target), false));
    return service.setImage(db, userId, "logo", id(target), false);
  }
  @Get("creators/:id") async creator(@Req() req: IncomingMessage, @Param("id") creatorId: string) {
    const { db, userId } = signedIn(this.context, req);
    const { photoKey, ...profile } = await service.publicProfile(db, userId, creatorId === "me" ? userId : id(creatorId));
    const { photos } = this.context;
    return { ...profile, photoUrl: photos && photoKey ? photos.viewUrl(photoKey) : null };
  }
  @Post("creators/:id/photo/report") @HttpCode(200) async reportProfilePhoto(@Req() req: IncomingMessage, @Param("id") creatorId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await service.reportProfilePhoto(db, userId, id(creatorId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Post("campaigns/:id/cover/report") @HttpCode(200) async reportCover(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await service.reportCover(db, userId, id(campaignId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Get("agencies/:id/team") team(@Req() req: IncomingMessage, @Param("id") agencyId: string) {
    const { db, userId } = signedIn(this.context, req);
    return team(db, userId, id(agencyId));
  }
  @Post("agencies/:id/invites") invite(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return createInvite(db, userId, id(agencyId), parse(inviteInput, body).role);
  }
  @Delete("agencies/:id/members/:userId") removeMember(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Param("userId") memberId: string) {
    const { db, userId } = signedIn(this.context, req);
    return removeMember(db, userId, id(agencyId), id(memberId));
  }
  @Post("invites/accept") @HttpCode(200) accept(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return acceptInvite(db, userId, parse(joinInput, body).token);
  }
  @Post("agencies") create(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { name, kind, area, phone } = parse(agencyInput, body);
    return once({ db, userId }, req, body, () => service.createAgency(db, userId, name, kind, { area, phone }));
  }
  @Put("agencies/:id/profile") agencyProfile(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.saveAgencyProfile(db, userId, id(agencyId), parse(agencyProfileInput, body));
  }
  @Post("agencies/:id/proof/upload") @HttpCode(200) async uploadProof(@Req() req: IncomingMessage, @Param("id") target: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const photos = photoStorage(this.context);
    const { size, contentType } = parse(proofInput, body);
    if (size > PROOF_MAX_BYTES) throw new ApiError(422, "PROOF_TOO_LARGE", "Proof must be 5 MB or smaller.");
    return { url: photos.uploadUrl(await service.proofSlot(db, userId, id(target), contentType), size, contentType) };
  }
  @Put("agencies/:id/proof") async savedProof(@Req() req: IncomingMessage, @Param("id") target: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { contentType } = parse(proofConfirmInput, body);
    const key = await service.proofSlot(db, userId, id(target), contentType);
    if (!(await photoStorage(this.context).exists(key))) throw new ApiError(422, "PROOF_MISSING", "The upload did not finish. Try again.");
    const { removedKey, ...result } = await service.confirmProof(db, userId, id(target), contentType);
    if (removedKey) await this.context.photos?.remove(removedKey).catch(() => {});
    return result;
  }
  @Delete("agencies/:id/proof") async removeProof(@Req() req: IncomingMessage, @Param("id") target: string) {
    const { db, userId } = signedIn(this.context, req);
    const { removedKey, ...result } = await service.removeProof(db, userId, id(target));
    if (removedKey) await photoStorage(this.context).remove(removedKey).catch(() => {});
    return result;
  }
  @Get("admin/agencies/:id/proof") async adminProof(@Req() req: IncomingMessage, @Param("id") target: string) {
    const { db, userId } = signedIn(this.context, req);
    const key = await service.adminProofKey(db, userId, id(target));
    // Five minutes, admin only. The key itself never leaves the server.
    return { url: photoStorage(this.context).viewUrl(key, 300) };
  }
  @Post("agencies/:id/report") @HttpCode(200) async reportAgency(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    await service.reportAgency(db, userId, id(agencyId), parse(reportInput, body).reason);
    return { ok: true };
  }
  @Get("options") options() {
    return service.listOptions(database(this.context));
  }
  @Post("admin/options") @HttpCode(200) addOption(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { kind, name } = parse(optionInput, body);
    return service.addOption(db, userId, kind, name);
  }
  @Post("admin/options/remove") @HttpCode(200) removeOption(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { kind, name } = parse(optionInput, body);
    return service.removeOption(db, userId, kind, name);
  }
  @Post("admin/limits") @HttpCode(200) setLimit(@Req() req: IncomingMessage, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { kind, max } = parse(limitInput, body);
    return service.setLimit(db, userId, kind, max);
  }
  @Get("admin/users") users(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.adminUsers(db, userId, parse(adminListQuery, query));
  }
  @Get("admin/agencies") adminAgencies(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.adminAgencies(db, userId, parse(adminListQuery, query));
  }
  @Get("admin/campaigns") adminCampaigns(@Req() req: IncomingMessage, @Query() query: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.adminCampaigns(db, userId, parse(adminListQuery, query));
  }
  @Post("admin/campaigns/:id/remove") @HttpCode(200) removeCampaign(@Req() req: IncomingMessage, @Param("id") campaignId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.removeCampaign(db, userId, id(campaignId));
  }
  @Post("admin/campaigns/:id/feature") @HttpCode(200) featureCampaign(@Req() req: IncomingMessage, @Param("id") campaignId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.featureCampaign(db, userId, id(campaignId), parse(featureInput, body).featured);
  }
  @Get("admin/queue") async queue(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    const queue = await service.adminQueue(db, userId);
    const { photos } = this.context;
    return { ...queue, reports: queue.reports.map(({ imageKey, ...r }) => ({ ...r, imageUrl: photos && imageKey ? photos.viewUrl(imageKey) : null })) };
  }
  @Get("agencies/assignable") assignable(@Req() req: IncomingMessage) {
    const { db, userId } = signedIn(this.context, req);
    return service.listAssignableAgencies(db, userId);
  }
  @Get("agencies/:id/assignments") assignments(@Req() req: IncomingMessage, @Param("id") agencyId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.listAssignments(db, userId, id(agencyId));
  }
  @Post("admin/agencies/:id/verify") @HttpCode(200) verify(@Req() req: IncomingMessage, @Param("id") agencyId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.verifyAgency(db, userId, id(agencyId));
  }
  @Post("admin/agencies/:id/approve") @HttpCode(200) approve(@Req() req: IncomingMessage, @Param("id") agencyId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.verifyAgency(db, userId, id(agencyId));
  }
  @Post("admin/agencies/:id/reject") @HttpCode(200) reject(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.rejectAgency(db, userId, id(agencyId), parse(rejectAgencyInput, body).reason);
  }
  @Post("admin/agencies/:id/pan-seen") @HttpCode(200) panSeen(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.setPanSeen(db, userId, id(agencyId), parse(panSeenInput, body).seen);
  }
  @Post("admin/agencies/:id/plan") @HttpCode(200) plan(@Req() req: IncomingMessage, @Param("id") agencyId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return service.setPlan(db, userId, id(agencyId), parse(planInput, body).plan);
  }
  @Post("admin/instagram/:id") @HttpCode(200) instagram(@Req() req: IncomingMessage, @Param("id") creatorId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    const { handle, approve, followers } = parse(instagramDecision, body);
    return service.decideInstagram(db, userId, id(creatorId), handle, approve, followers);
  }
  @Post("admin/reports/:id/suspend") @HttpCode(200) async suspend(@Req() req: IncomingMessage, @Param("id") reportId: string) {
    const { db, userId } = signedIn(this.context, req);
    return dropFiles(this.context, await service.suspendReported(db, userId, id(reportId)));
  }
  @Post("admin/users/:id/unsuspend") @HttpCode(200) unsuspend(@Req() req: IncomingMessage, @Param("id") targetId: string) {
    const { db, userId } = signedIn(this.context, req);
    return service.liftSuspension(db, userId, id(targetId));
  }
  @Post("admin/reports/:id") @HttpCode(200) async resolve(@Req() req: IncomingMessage, @Param("id") reportId: string, @Body() body: unknown) {
    const { db, userId } = signedIn(this.context, req);
    return dropFiles(this.context, await service.resolveReport(db, userId, id(reportId), parse(resolveInput, body).remove));
  }
}
