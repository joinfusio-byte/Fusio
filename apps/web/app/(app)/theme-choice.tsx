"use client";
import { useEffect, useState } from "react";
import { readThemeMode, setThemeMode, type ThemeMode } from "@fusio/ui";

const modes: readonly (readonly [ThemeMode, string])[] = [["light", "Light"], ["dark", "Dark"], ["system", "System"]];

/** Light, Dark or System, remembered on this device. */
export function ThemeChoice() {
  const [mode, setMode] = useState<ThemeMode>();
  useEffect(() => {
    const read = () => setMode(readThemeMode());
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  return (
    <div>
      <p className="theme-label">Theme</p>
      <div className="theme-choice" role="group" aria-label="Theme">
        {modes.map(([value, label]) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => { setThemeMode(value); setMode(value); }}>{label}</button>)}
      </div>
    </div>
  );
}
