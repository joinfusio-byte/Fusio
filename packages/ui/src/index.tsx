import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const variants = {
  primary: "bg-primary text-primary-foreground",
  accent: "bg-accent text-accent-foreground",
  outline: "border border-border-strong bg-surface text-text",
  destructive: "bg-danger text-on-status",
};
export function Button({ variant = "primary", loading, disabled, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; loading?: boolean }) {
  return <button type="button" {...p} disabled={disabled || loading} aria-busy={loading} className={`min-h-12 rounded-full px-6 font-semibold disabled:opacity-50 ${focus} ${variants[variant]}`}>{loading ? "Loading…" : children}</button>;
}
const tones = { success: "bg-success text-on-status", warning: "bg-warning text-on-status", danger: "bg-danger text-on-status", brand: "bg-primary text-primary-foreground" };
export function Badge({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-block self-start justify-self-start rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}
export function Field({ label, error, id, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; id: string }) {
  return <div className="grid gap-1"><label htmlFor={id} className="font-semibold">{label}</label>
    <input {...p} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={`min-h-12 rounded-xl border border-border-strong bg-surface px-3 ${focus}`} />
    {error && <p id={`${id}-error`} className="text-sm text-danger-text">{error}</p>}</div>;
}
export function Card({ children }: { children: ReactNode }) {
  return <article className="grid content-start gap-3 rounded-3xl border border-border bg-surface p-5">{children}</article>;
}
export * from "./shell";
export * from "./forms";
export * from "./controls";
export * from "./motion";
export * from "./feedback";
export function ButtonLink({ href, variant = "primary", children }: { href: string; variant?: "primary" | "outline"; children: ReactNode }) {
  return <a href={href} className={`grid min-h-12 place-items-center rounded-full px-6 font-bold ${focus} ${variants[variant]}`}>{children}</a>;
}
export * from "./icons";
