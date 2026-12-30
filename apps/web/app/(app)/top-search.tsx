"use client";
import { usePathname } from "next/navigation";
import "./soft.css";

/** Desktop header search for creators. Discover already has its own box, so it is left out there. */
export function TopSearch() {
  const path = usePathname();
  if (path.startsWith("/agency") || path.startsWith("/admin") || path.startsWith("/discover")) return null;
  return (
    <form className="top-search" role="search" action="/discover">
      <input type="search" name="q" aria-label="Search campaigns" placeholder="Search campaigns" maxLength={80} />
    </form>
  );
}
