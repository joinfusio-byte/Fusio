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
      // A move between bottom tabs slides in from that tab's side.
      const tabs = [...document.querySelectorAll<HTMLAnchorElement>(".fl-pill a")].map((a) => new URL(a.href).pathname);
      const tabOf = (p: string) => tabs.reduce((best, x, i) => ((p === x || p.startsWith(`${x}/`)) && (best < 0 || x.length > tabs[best]!.length) ? i : best), -1);
      const was = tabOf(from), next = tabOf(url.pathname);
      document.documentElement.dataset.slide = was < 0 || next < 0 || was === next || innerWidth >= 1024 ? "" : next > was ? "next" : "prev";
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
  // Swipe sideways on a tab screen to reach its neighbour. Pages with fields are left alone so nothing typed is lost.
  useEffect(() => {
    let start: { x: number; y: number; at: number } | undefined;
    const down = (e: TouchEvent) => {
      start = undefined;
      const point = e.touches[0];
      if (!point || e.touches.length > 1 || innerWidth >= 1024 || point.clientX < 24 || point.clientX > innerWidth - 24) return;
      for (let el = e.target as Element | null; el && el !== document.body; el = el.parentElement) {
        if (el.matches("input,textarea,select,[role=dialog],.fl-pill") || (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX))) return;
      }
      start = { x: point.clientX, y: point.clientY, at: Date.now() };
    };
    const up = (e: TouchEvent) => {
      const point = e.changedTouches[0];
      if (!start || !point) return;
      const dx = point.clientX - start.x, dy = point.clientY - start.y, quick = Date.now() - start.at < 600;
      start = undefined;
      if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2 || document.querySelector("#content :is(form:not([role=search]),textarea,input:not([type=search]))")) return;
      const links = [...document.querySelectorAll<HTMLAnchorElement>(".fl-pill a")];
      const here = links.findIndex((a) => new URL(a.href).pathname === location.pathname);
      if (here >= 0) links[here + (dx < 0 ? 1 : -1)]?.click();
    };
    addEventListener("touchstart", down, { passive: true });
    addEventListener("touchend", up, { passive: true });
    return () => { removeEventListener("touchstart", down); removeEventListener("touchend", up); };
  }, []);
  return null;
}
