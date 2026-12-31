"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Search } from "@fusio/ui";

/** Desktop header search for creators. Home and Discover already have their own box. Press / to focus it. */
export function TopSearch() {
  const path = usePathname();
  const box = useRef<HTMLInputElement>(null);
  const hidden = /^\/(agency|admin|discover|home|pr)(\/|$)/.test(path);
  useEffect(() => {
    const focus = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
      if (!box.current) return;
      e.preventDefault();
      box.current.focus();
    };
    addEventListener("keydown", focus);
    return () => removeEventListener("keydown", focus);
  }, []);
  if (hidden) return null;
  return (
    <form className="fl-search" role="search" action="/discover">
      <Search size={17} aria-hidden />
      <input ref={box} type="search" name="q" aria-label="Search campaigns" aria-keyshortcuts="/" placeholder="Search campaigns" maxLength={80} />
    </form>
  );
}
