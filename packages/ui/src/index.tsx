import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

// Same control standard as components.css: var(--control) height (40px,
// 44px on touch), text and icon centred on one line, long labels wrap
// inside the control instead of clipping.
const focus = "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";
const buttonBox = `inline-flex min-h-[var(--control)] min-w-0 max-w-full items-center justify-center gap-2 rounded-full px-4 text-center text-sm font-bold leading-none [overflow-wrap:break-word] [&>svg]:block [&>svg]:size-[18px] [&>svg]:shrink-0 ${focus}`;
const variants = {
  primary: "bg-primary text-primary-foreground",
  accent: "bg-accent text-accent-foreground",
  outline: "border border-border-strong bg-surface text-text",
  destructive: "bg-danger text-on-status",
};
export function Button({ variant = "primary", loading, disabled, className = "", children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; loading?: boolean }) {
  return <button type="button" {...p} disabled={disabled || loading} aria-busy={loading || undefined} className={`${buttonBox} disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-progress ${variants[variant]} ${className}`}>{loading && <span aria-hidden className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />}{children}</button>;
}
const tones = { success: "bg-success text-on-status", warning: "bg-warning text-on-status", danger: "bg-danger text-on-status", brand: "bg-primary text-primary-foreground" };
export function Badge({ tone, className = "", children }: { tone: keyof typeof tones; className?: string; children: ReactNode }) {
  return <span className={`inline-flex min-h-6 max-w-full items-center justify-center gap-1.5 self-start justify-self-start rounded-full px-2.5 py-0.5 text-center text-xs font-semibold leading-tight [overflow-wrap:anywhere] [&>svg]:block [&>svg]:size-3.5 [&>svg]:shrink-0 ${tones[tone]} ${className}`}>{children}</span>;
}
export function Field({ label, error, id, className = "", ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; id: string }) {
  return <div className="grid min-w-0 content-start gap-1"><label htmlFor={id} className="text-sm font-semibold leading-snug text-text-muted">{label}</label>
    <input {...p} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={`min-h-[var(--control)] w-full min-w-0 rounded-xl border border-border-strong bg-surface px-3 py-0 text-sm leading-tight disabled:cursor-not-allowed disabled:opacity-45 aria-[invalid=true]:border-danger ${focus} ${className}`} />
    {error && <p id={`${id}-error`} className="text-sm font-semibold leading-snug text-danger-text">{error}</p>}</div>;
}
export function Card({ children }: { children: ReactNode }) {
  return <article className="grid content-start gap-3 rounded-3xl border border-border bg-surface p-5">{children}</article>;
}
export * from "./forms";
export * from "./controls";
export * from "./motion";
export * from "./feedback";
export function ButtonLink({ href, variant = "primary", className = "", children }: { href: string; variant?: "primary" | "outline"; className?: string; children: ReactNode }) {
  return <a href={href} className={`${buttonBox} ${variants[variant]} ${className}`}>{children}</a>;
}
export * from "./icons";
