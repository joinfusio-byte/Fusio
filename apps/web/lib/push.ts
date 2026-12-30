import { api } from "./api";

type Side = "creator" | "agency" | "admin";
export const pushKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
export const currentDevice = async () => (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription();

export async function turnOn(side: Side) {
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Allow notifications in your browser settings.");
  const worker = await navigator.serviceWorker.ready;
  const device = await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushKey });
  const { endpoint, keys } = device.toJSON();
  await api(side, "/me/push", "PUT", { endpoint, p256dh: keys?.p256dh, auth: keys?.auth });
}
/** Also used at sign-out, so a shared phone stops getting the last person's alerts. */
export async function turnOff(side: Side) {
  const device = await currentDevice();
  if (!device) return;
  await api(side, "/me/push", "DELETE", { endpoint: device.endpoint }).catch(() => {});
  await device.unsubscribe();
}
