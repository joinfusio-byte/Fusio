"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { authFor, supabase } from "../../lib/auth";
import { BellIcon } from "@fusio/ui";

type Feed = { items: { readAt: string | null }[] };
type Queue = { agencies: unknown[]; reports: unknown[]; instagram?: unknown[] };

/** Header bell. Creators and agencies see unread notifications, admins see what is waiting for them. */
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
          const q = await api<Queue>("admin", "/admin/queue");
          n = q.agencies.length + q.reports.length + (q.instagram?.length ?? 0);
        } else n = (await api<Feed>(side, "/me/notifications")).items.filter((i) => !i.readAt).length;
        if (!live) return;
        setCount(n);
        // Also puts the number on the installed app's icon, where the phone supports it.
        const app = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void> };
        app.setAppBadge?.(n).catch(() => {});
      } catch { if (live) setCount(null); }
    }
    void check();
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    addEventListener("notices-read", check);
    return () => { live = false; clearInterval(timer); document.removeEventListener("visibilitychange", check); removeEventListener("notices-read", check); };
  }, [side, path]);
  if (count === null) return null;
  const href = side === "admin" ? "/admin" : side === "agency" ? "/agency/notifications" : "/notifications";
  return (
    <Link className="bell" href={href} aria-label={count ? `Notifications, ${count} new` : "Notifications"}>
      <BellIcon size={22} aria-hidden />
      {count > 0 && <span aria-hidden>{count > 9 ? "9+" : count}</span>}
    </Link>
  );
}
