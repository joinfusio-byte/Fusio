"use client";
import { useEffect, useRef } from "react";
import { Search } from "@fusio/ui";

export type SearchScope = { action: string; label: string; placeholder: string };

/** One header search, scoped to the hat being worn. Always on desktop;
 *  on a phone the shell shows it behind the search icon. Press / to focus. */
export function TopSearch({ scope, autoFocus = false }: { scope: SearchScope; autoFocus?: boolean }) {
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) box.current?.focus();
    const focus = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
      if (!box.current || box.current.offsetParent === null) return;
      e.preventDefault();
      box.current.focus();
    };
    addEventListener("keydown", focus);
    return () => removeEventListener("keydown", focus);
  }, [autoFocus]);
  return (
    <form className="search-box" role="search" action={scope.action}>
      <Search size={20} aria-hidden />
      <input ref={box} type="search" name="q" aria-label={scope.label} aria-keyshortcuts="/" placeholder={scope.placeholder} maxLength={80} enterKeyHint="search" />
      <kbd aria-hidden>/</kbd>
    </form>
  );
}
