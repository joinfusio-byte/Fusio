"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { authFor, supabase } from "../../lib/auth";
import { loadPrRequests } from "../pr-role/api";
import { BellIcon } from "@fusio/ui";

type Feed = { items: { readAt: string | null }[] };
type Queue = { agencies: unknown[]; reports: unknown[]; instagram?: unknown[] };

/** Header bell, badge capped at 9+. Creators (PR mode included) and agencies see
 *  unread notifications; admins see the whole queue, PR requests included. */
export function Bell() {
  const path = usePathname();
  const side = path.startsWith("/admin") ? "admin" : path.startsWith("/agency") ? "agency" : "creator";
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    async function check() {
      if (document.hidden) return;
      try {
        if (supabase && !(await authFor(side === "admin")!.auth.getSession()).data.session) { if (live) setCount(null); return; }
        let n: number;
        if (side === "admin") {
          const [q, prRequests] = await Promise.all([
            api<Queue>("admin", "/admin/queue"),
            loadPrRequests().then((r) => r.filter((x) => x.status === "pending").length, () => 0),
          ]);
          n = q.agencies.length + q.reports.length + (q.instagram?.length ?? 0) + prRequests;
          if (live) dispatchEvent(new CustomEvent("fusio-counts", { detail: { prRequests } }));
        } else n = (await api<Feed>(side, "/me/notifications")).items.filter((i) => !i.readAt).length;
        if (!live) return;
        setCount(n);
        // Also puts the number on the installed app's icon, where the phone supports it.
        const app = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void> };
        app.setAppBadge?.(n).catch(() => {});
        dispatchEvent(new CustomEvent("fusio-counts", { detail: { unread: n } }));
      } catch { if (live) setCount(null); }
    }
    void check();
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    addEventListener("notices-read", check);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", check); removeEventListener("notices-read", check); };
  }, [side, path]);
  const shown = count ?? 0;
  const href = side === "admin" ? "/admin" : side === "agency" ? "/agency/notifications" : "/notifications";
  return (
    <Link className="bell" href={href} aria-label={shown ? `Notifications, ${shown} new` : "Notifications"}>
      <BellIcon size={20} aria-hidden />
      {shown > 0 && <span aria-hidden>{shown > 9 ? "9+" : shown}</span>}
    </Link>
  );
}
