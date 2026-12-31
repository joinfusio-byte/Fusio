"use client";
import { useEffect, useRef, useState } from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Tab<K extends string> = { key: K; label: string; count?: number };

/** Tabs whose highlight glides to the chosen one. */
export function Tabs<K extends string>({ label, tabs, value, onChange }: { label: string; tabs: Tab<K>[]; value: K; onChange: (key: K) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top: number; width: number; "--h": string }>();
  const shape = tabs.map((t) => `${t.key}${t.count ?? ""}`).join();
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const on = el.querySelector<HTMLElement>("button.on");
      if (on) setAt({ left: on.offsetLeft, top: on.offsetTop + on.offsetHeight - 3, width: on.offsetWidth, "--h": `${on.offsetHeight}px` });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [value, shape]);
  return (
    <div ref={box} className="tabs glide" role="group" aria-label={label}>
      {tabs.map((t) => <button key={t.key} type="button" className={t.key === value ? "on" : ""} aria-pressed={t.key === value} onClick={() => onChange(t.key)}>{t.label}{!!t.count && <span className="count">{t.count}</span>}</button>)}
      {at && <span className="glide-line" aria-hidden style={at} />}
    </div>
  );
}

/** A bar at the bottom of a phone screen, shown while the target is out of view. */
export function StickyBar({ targetId, note, label, href }: { targetId: string; note: string; label: string; href?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const watch = new IntersectionObserver(([entry]) => setShow(!entry?.isIntersecting));
    watch.observe(target);
    return () => watch.disconnect();
  }, [targetId]);
  if (!show) return null;
  const go = () => document.getElementById(targetId)?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
  return (
    <div className="sticky-bar">
      <b>{note}</b>
      {href ? <a className="btn btn-primary" href={href}>{label}</a> : <button type="button" className="btn btn-primary" onClick={go}>{label}</button>}
    </div>
  );
}

