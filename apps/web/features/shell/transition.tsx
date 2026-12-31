"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import "./transition.css";

type Doc = Document & { startViewTransition?: (update: () => Promise<void>) => unknown };

/** Cross-fades between screens for every internal link. Browsers without View Transitions just navigate. */
export function PageTransition() {
  const router = useRouter();
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const doc = document as Doc;
      if (!doc.startViewTransition || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const link = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      const from = location.pathname;
      // Same screen (filters, #anchors), other sites, the API and files are left alone.
      if (url.origin !== location.origin || url.pathname === from || url.pathname.startsWith("/api/") || url.pathname.includes(".")) return;
      // Next's Link sees this and does not navigate a second time. Its own onClick still runs.
      event.preventDefault();
      doc.startViewTransition(() => new Promise<void>((resolve) => {
        router.push(url.pathname + url.search + url.hash);
        const started = Date.now();
        const timer = setInterval(() => {
          const ready = location.pathname !== from && !document.querySelector(".sk, .sk-auth");
          // Never hold the old screen for long.
          if (!ready && Date.now() - started < 600) return;
          clearInterval(timer);
          resolve();
        }, 30);
      }));
    };
    addEventListener("click", click, true);
    return () => removeEventListener("click", click, true);
  }, [router]);
  return null;
}
