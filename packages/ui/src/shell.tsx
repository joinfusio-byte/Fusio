"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "@phosphor-icons/react/ssr";

const focus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

export type ThemeMode = "light" | "dark" | "system";

/** The saved choice. Nothing saved means the device setting is followed. */
export function readThemeMode(): ThemeMode {
  try { const t = localStorage.getItem("theme"); return t === "light" || t === "dark" ? t : "system"; } catch { return "system"; }
}

export function setThemeMode(mode: ThemeMode) {
  document.documentElement.dataset.theme = mode === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : mode;
  try {
    if (mode === "system") localStorage.removeItem("theme"); else localStorage.setItem("theme", mode);
  } catch { /* storage blocked: theme lasts for this page */ }
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => {
      const t = document.documentElement.dataset.theme;
      setDark(t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
    };
    read();
    // Another theme control on the page can change it too.
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  const Icon = dark ? Sun : Moon;
  return <button type="button" onClick={() => setThemeMode(dark ? "light" : "dark")} aria-label={dark ? "Use light theme" : "Use dark theme"} className={`grid size-12 place-items-center rounded-xl border border-border-strong ${focus}`}><Icon size={20} aria-hidden /></button>;
}
