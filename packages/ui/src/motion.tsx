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

/** Counts up to the number the first time it is on screen. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watch.disconnect();
      if (calm()) return setShown(value);
      const start = performance.now();
      const tick = (now: number) => {
        const part = Math.min(1, Math.max(0, (now - start) / 700));
        setShown(Math.round(value * (1 - (1 - part) ** 3)));
        if (part < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    watch.observe(el);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref}>{shown.toLocaleString("en-IN")}</span>;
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

/** A small heart that flies from the button to the Profile menu item, where saved campaigns are kept. */
export function flyHeart(from: HTMLElement) {
  if (calm()) return;
  const to = [...document.querySelectorAll<HTMLElement>('nav a[href="/profile"]')].find((a) => a.offsetParent || a.getClientRects().length);
  if (!to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const heart = document.createElement("span");
  heart.textContent = "\u2665";
  heart.setAttribute("aria-hidden", "true");
  heart.className = "fly";
  heart.style.left = `${a.left + a.width / 2}px`;
  heart.style.top = `${a.top}px`;
  document.body.append(heart);
  const x = b.left + b.width / 2 - (a.left + a.width / 2), y = b.top + b.height / 2 - a.top;
  heart.animate([{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${x / 2}px,${Math.min(0, y) - 60}px) scale(1.4)` }, { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0.4 }], { duration: 650, easing: "cubic-bezier(.4,0,.2,1)" }).finished.finally(() => heart.remove());
}
