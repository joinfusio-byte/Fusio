import { headers } from "next/headers";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import "./premium.css";
import { RegisterSw } from "./register-sw";
import { PageTransition } from "../features/shell/transition";
import { InstallBanner } from "./install";
import { appFor, apps } from "../lib/app";
import { site } from "../lib/site";
export async function generateMetadata() {
  const app = apps[appFor((await headers()).get("host") ?? "")];
  return { metadataBase: new URL(site), title: app.title, manifest: app.manifest, icons: { icon: app === apps.creator ? "/favicon.svg" : app.icon, apple: app.icon }, appleWebApp: { title: app.title }, robots: { index: false }, verification: { google: process.env.GOOGLE_SITE_VERIFICATION } };
}
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#F6F3F8" }; // hardcoded-ok: meta theme-color matches --background
// Reading the headers makes every page render on request, which the per-request nonce needs (see proxy.ts).
export default async function Layout({ children }: { children: React.ReactNode }) { const nonce = (await headers()).get("x-nonce") ?? undefined; return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.fusioInstall=e;dispatchEvent(new Event("fusio-install"))})` }} /></head><body>{children}<InstallBanner /><RegisterSw /><PageTransition /></body></html>; }
