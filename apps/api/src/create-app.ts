import "reflect-metadata";
import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { ArgumentsHost, Catch, Controller, ExceptionFilter, Get, HttpException, HttpStatus, Inject, Module, Req } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { type Context, noContext } from "./context.js";
import { errorsSince } from "@fusio/db/ops";
import { ApiError, asApiError } from "./errors.js";
import { pushAfterWrite } from "./push.js";
import { address, rateLimit } from "./limit.js";
import { CircleController } from "./circle-routes.js";
import { PrController, PrSheetController } from "./pr-routes.js";
import { InstagramController } from "./instagram-routes.js";
import { KitController, ToolsController } from "./tool-routes.js";
import { FinanceController } from "./finance-routes.js";
import { AdminController, AgencyCampaignsController, ApplicationsController, CampaignsController, CommunityController, CONTEXT, DeliverablesController, MeController } from "./routes.js";

@Controller("health")
class HealthController {
  constructor(@Inject(CONTEXT) private context: Context) {}
  @Get() check() { return { status: "ok" }; }
  // For the hourly alert check. It says only whether there were errors, not what they were.
  @Get("errors") async errors() {
    const since = new Date(Date.now() - 2 * 3_600_000);
    if (this.context.db && (await errorsSince(this.context.db, since))) throw new ApiError(503, "RECENT_ERRORS", "Server errors were recorded in the last 2 hours.");
    return { status: "ok" };
  }
  // The caller's own address, as the rate limit sees it. Opened through the web app and directly,
  // the two answers show whether signed-out visitors are counted apart (docs/14).
  @Get("address") seen(@Req() req: IncomingMessage) { return { address: address(req) ?? null }; }
}
@Module({})
class AppModule {
  static with(context: Context) {
    return {
      module: AppModule,
      controllers: [AdminController, HealthController, MeController, CampaignsController, AgencyCampaignsController, ApplicationsController, DeliverablesController, CommunityController, PrController, PrSheetController, CircleController, ToolsController, KitController, InstagramController, FinanceController],
      providers: [{ provide: CONTEXT, useValue: context }],
    };
  }
}

// Error shape from docs/07. Client messages never include exception text or stack traces.
@Catch()
export class ErrorFilter implements ExceptionFilter {
  constructor(private report?: Context["report"]) {}
  async catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const known = asApiError(error);
    const status = known?.status ?? (error instanceof HttpException ? error.getStatus() : 500);
    const requestId = res.getHeader("x-request-id");
    // Name only: messages can carry personal data.
    if (status >= 500 && !known) {
      const name = error instanceof Error ? error.name : "unknown";
      console.error(JSON.stringify({ level: "error", requestId, name }));
      // Awaited so a serverless instance is not frozen before the write. A failed write is ignored.
      const path = String(host.switchToHttp().getRequest().originalUrl ?? "").split("?")[0]!;
      await this.report?.({ requestId: String(requestId), name, path }).catch(() => {});
    }
    const code = known?.code ?? HttpStatus[status] ?? "ERROR";
    const message = known?.message ?? (status === 404 ? "Not found." : status >= 500 ? "Something went wrong." : "Request could not be processed.");
    res.status(status).json({ error: { code, message, details: { requestId, ...(known?.fields && { fields: known.fields }) } } });
  }
}

export async function createApp(log = true, context: Context = noContext) {
  const app = await NestFactory.create(AppModule.with(context), { logger: log ? ["error", "warn"] : false });
  app.getHttpAdapter().getInstance().disable("x-powered-by");
  app.use((req: IncomingMessage & { originalUrl: string }, res: ServerResponse, next: () => void) => {
    const requestId = randomUUID();
    const start = Date.now();
    res.setHeader("x-request-id", requestId);
    res.setHeader("x-content-type-options", "nosniff");
    res.setHeader("cache-control", "no-store");
    // Query strings are left out because they can carry personal data.
    if (log) res.on("finish", () => console.log(JSON.stringify({ level: "info", requestId, method: req.method, path: req.originalUrl.split("?")[0], status: res.statusCode, ms: Date.now() - start })));
    next();
  });
  app.use((req: IncomingMessage, _res: ServerResponse, next: (error?: unknown) => void) => {
    if (!context.prepare) return next();
    context.prepare(req.headers).then(() => next(), next);
  });
  app.use((req: IncomingMessage & { originalUrl: string }, res: ServerResponse, next: () => void) => {
    const reading = req.method === "GET" || req.method === "HEAD";
    const leaving = req.method === "DELETE" && req.originalUrl.split("?")[0] === "/me";
    if (reading || leaving || !context.suspended?.(req.headers)) return next();
    res.writeHead(403, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: { code: "SUSPENDED", message: "Your account is suspended. Contact Fusio support.", details: { requestId: res.getHeader("x-request-id") } } }));
  });
  app.use(rateLimit(context.userFor, 600, 60, Date.now, context.hit));
  app.useGlobalInterceptors(pushAfterWrite(context));
  app.useGlobalFilters(new ErrorFilter(context.report));
  return app;
}
