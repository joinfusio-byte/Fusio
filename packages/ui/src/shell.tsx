"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Compass, Home, Megaphone, MessagesSquare, Moon, Sun, User } from "lucide-react";

const focus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    setDark(t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);
  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* storage blocked: theme lasts for this page */ }
    setDark(!dark);
  }
  const Icon = dark ? Sun : Moon;
  return <button type="button" onClick={toggle} aria-label={dark ? "Use light theme" : "Use dark theme"} className={`grid size-11 place-items-center rounded-xl border border-border-strong ${focus}`}><Icon size={20} aria-hidden /></button>;
}

const items = [["Home", Home], ["Discover", Compass], ["Communities", MessagesSquare], ["My Campaigns", Megaphone], ["Profile", User]] as const;

/** Creator shell: bottom bar below 768px, icon rail to 1023px, sidebar from 1024px. */
export function AppShell({ active, children }: { active: (typeof items)[number][0]; children: ReactNode }) {
  return (
    <div className="min-h-dvh md:pl-20 lg:pl-60">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-2">
        <span className="font-heading text-lg font-extrabold">Fusio</span><ThemeToggle />
      </header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-20 md:flex-col md:gap-1 md:border-r md:border-t-0 md:p-2 lg:w-60">
        {items.map(([label, Icon]) => (
          <a key={label} href={label === "Home" ? "/" : label === "Discover" ? "/discover" : "/soon"} aria-label={label} aria-current={label === active ? "page" : undefined}
            className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold md:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm ${focus} ${label === active ? "bg-primary text-primary-foreground" : "text-text-muted"}`}>
            <Icon size={20} aria-hidden /><span className="max-w-full truncate md:hidden lg:inline">{label === "My Campaigns" ? <><span className="lg:hidden">Campaigns</span><span className="hidden lg:inline">{label}</span></> : label}</span>
          </a>
        ))}
      </nav>
      <div className="pb-20 md:pb-0">{children}</div>
    </div>
  );
}
