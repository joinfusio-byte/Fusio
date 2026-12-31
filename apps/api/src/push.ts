import type { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { mergeMap } from "rxjs";
import { sendNotification, setVapidDetails } from "web-push";
import { adminDevices, claimUnsent, dropDevice } from "@fusio/db/push";
import type { Context } from "./context.js";

type Device = { endpoint: string; p256dh: string; auth: string };
type Db = NonNullable<Context["db"]>;

// Kept general, because it shows on a locked screen.
const text: Record<string, string> = {
  "pr.invited": "A campaign team would like you to apply.",
  "pr.sent": "A shortlist was sent to you to review.",
  "pr.reviewed": "Your shortlist has a new review.",
  "pr_role.approved": "Your PR access was approved.",
  "pr_role.rejected": "Your PR request was reviewed.",
  "pr_shortlist.sent": "A PR sent you a creator shortlist.",
  "pr_consent.requested": "A PR asked to share your payment details with an agency.",
  "pr_consent.approved": "A creator approved sharing their payment details.",
  "pr_consent.declined": "A creator declined to share their payment details.",
  "application.Selected": "You were selected for a campaign.",
  "application.Applied": "A creator applied to your campaign.",
  "application.Content Submitted": "Content is waiting for review.",
  "deliverable.changes_requested": "Changes were requested on your content.",
  "deliverable.live": "A creator posted their content.",
  "community.announcement": "New campaign announcement.",
  "community.reply": "Someone replied to your post.",
};

async function send(db: Db, device: Device, body: string, url: string) {
  try {
    await sendNotification({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, JSON.stringify({ title: "Fusio", body, url }), { TTL: 86_400, timeout: 3000 });
  } catch (error) {
    // The phone has dropped this subscription.
    if ([404, 410].includes((error as { statusCode?: number }).statusCode ?? 0)) await dropDevice(db, device.endpoint);
  }
}

async function deliver(db: Db, path: string) {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey } = process.env;
  if (!publicKey || !privateKey) return;
  setVapidDetails("https://fusio-web.vercel.app", publicKey, privateKey);
  const jobs = (await claimUnsent(db)).map((n) => send(db, n.device, text[n.kind] ?? "You have a new update.", n.agency ? "/agency/notifications" : "/notifications"));
  // Admins have no notification rows, so these requests alert them directly.
  if (path === "/agencies" || path === "/me/instagram-check" || path.endsWith("/report"))
    jobs.push(...(await adminDevices(db)).map((d) => send(db, d, "Something is waiting for review.", "/admin")));
  await Promise.all(jobs);
}

/** After a successful change, sends whatever alerts it created. A failed alert never fails the request. */
export const pushAfterWrite = (context: Context): NestInterceptor => ({
  intercept(http: ExecutionContext, next: CallHandler) {
    const req = http.switchToHttp().getRequest<{ method: string; originalUrl: string }>();
    return next.handle().pipe(mergeMap(async (body) => {
      if (req.method !== "GET" && context.db) await deliver(context.db, req.originalUrl.split("?")[0]!).catch(() => console.error(JSON.stringify({ level: "error", name: "PushFailed" })));
      return body;
    }));
  },
});
