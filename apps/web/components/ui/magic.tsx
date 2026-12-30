"use client";
// Border beam and number ticker, rewritten from the ideas in Magic UI (MIT, github.com/magicuidesign/magicui)
// (and blur fade) without the motion library. See THIRD_PARTY_NOTICES.md.
import { useEffect, useState } from "react";

/** A light that travels once around the border of its positioned parent. */
export function BorderBeam() {
  return <span className="fx-beam" aria-hidden="true" />;
}

/** Counts up to a number. Shows the final value at once when motion is reduced. */
export function NumberTicker({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!value || matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); return; }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 600));
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{shown}</>;
}

/** A soft blur-in for the first screen. Styles are in features/public/public.css. */
export function BlurFade({ delay = 0, children }: { delay?: number; children: React.ReactNode }) {
  return <div className="fx-fade" style={{ animationDelay: `${delay}ms` }}>{children}</div>;
}
