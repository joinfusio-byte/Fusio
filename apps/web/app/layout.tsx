import { headers } from "next/headers";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { RegisterSw } from "./register-sw";
export const metadata = { title: "Fusio", robots: { index: false }, verification: { google: process.env.GOOGLE_SITE_VERIFICATION } };
export const viewport = { themeColor: "#27348B" };
// Reading the headers makes every page render on request, which the per-request nonce needs (see proxy.ts).
export default async function Layout({ children }: { children: React.ReactNode }) { const nonce = (await headers()).get("x-nonce") ?? undefined; return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}` }} /></head><body>{children}<RegisterSw /></body></html>; }
