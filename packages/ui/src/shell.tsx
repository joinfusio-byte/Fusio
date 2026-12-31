"use client";

/* Fusio is light only (Dusty Lilac, locked 2026-12-31).
   These helpers keep their old names so existing screens keep working,
   but every mode resolves to light. */

export type ThemeMode = "light" | "dark" | "system";

export function readThemeMode(): ThemeMode {
  return "light";
}

export function setThemeMode(_mode: ThemeMode) {
  document.documentElement.dataset.theme = "light";
  try { localStorage.removeItem("theme"); } catch { /* storage blocked */ }
}

/** No theme toggle in a light-only product. Kept so imports do not break. */
export function ThemeToggle() {
  return null;
}
