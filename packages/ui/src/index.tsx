import type { AnchorHTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

/* Fusio primitives. They render the global classes in components.css, so a
   screen built from these and a hand-written `className="btn btn-primary"`
   look identical. Rules: docs/03-ui-ux-design.md. */

const cx = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(" ");

const buttonVariants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline: "btn-secondary",
  soft: "btn-soft",
  accent: "btn-soft",
  ghost: "btn-ghost",
  danger: "btn-danger",
  destructive: "btn-danger",
  light: "btn-light",
} as const;
const buttonSizes = { lg: "btn-lg", md: "", sm: "btn-sm", xs: "btn-xs" } as const;
export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;
const buttonClass = (variant: ButtonVariant, size: ButtonSize, block?: boolean, extra = "") => cx("btn", buttonVariants[variant], buttonSizes[size], block && "btn-block", extra);

export function Button({ variant = "primary", size = "md", block, loading, disabled, className = "", children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; loading?: boolean }) {
  return <button type="button" {...p} disabled={disabled || loading} aria-busy={loading || undefined} className={buttonClass(variant, size, block, className)}>{loading && <span aria-hidden className="btn-spin" />}{children}</button>;
}
export function ButtonLink({ href, variant = "primary", size = "md", block, className = "", children, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: ButtonVariant; size?: ButtonSize; block?: boolean }) {
  return <a {...p} href={href} className={buttonClass(variant, size, block, className)}>{children}</a>;
}

const badgeTones = {
  paid: "b-paid", verified: "b-verified", success: "b-success", barter: "b-barter", info: "b-info",
  brand: "b-brand", warning: "b-warn", dummy: "b-dummy", danger: "b-danger", neutral: "b-neutral", plum: "b-plum",
} as const;
export type BadgeTone = keyof typeof badgeTones;
export function Badge({ tone = "neutral", className = "", children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return <span className={cx("badge", badgeTones[tone], className)}>{children}</span>;
}
/** Every piece of seeded or sample data carries this. Dummy data is never deleted. */
export function DummyBadge({ children = "Dummy" }: { children?: ReactNode }) {
  return <span className="badge b-dummy" title="Sample data for testing">{children}</span>;
}

export function Field({ label, error, hint, id, className = "", ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; id: string }) {
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
    <input {...p} id={id} aria-invalid={!!error || undefined} aria-describedby={described} className={cx("input", className)} />
    {error && <p id={`${id}-error`} className="err" role="alert">{error}</p>}
  </div>;
}

const cardTones = { white: "", tint: "card-tint", blush: "card-blush", sage: "card-sage", plum: "card-plum", line: "card-line" } as const;
export function Card({ tone = "white", as: Tag = "article", className = "", children }: { tone?: keyof typeof cardTones; as?: "article" | "section" | "div"; className?: string; children: ReactNode }) {
  return <Tag className={cx("card", cardTones[tone], className)}>{children}</Tag>;
}

/** Page title block. One h1 per screen; actions sit on the right on desktop. */
export function PageHeader({ title, sub, actions, children }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return <header className="page-head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}{children}</div>{actions && <div className="row">{actions}</div>}</header>;
}
export function Section({ title, sub, action, id, children, className = "" }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; id?: string; children: ReactNode; className?: string }) {
  const headId = id ? `${id}-title` : undefined;
  return <section className={cx("section", className)} id={id} aria-labelledby={headId}>
    {title && <div className="section-head"><div><h2 id={headId}>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</div>}
    {children}
  </section>;
}

const tileTones = { wash: "", blush: "tile-blush", sage: "tile-sage", tan: "tile-tan", plum: "tile-plum", ground: "tile-ground" } as const;
export function Tile({ tone = "wash", size, children }: { tone?: keyof typeof tileTones; size?: "sm" | "lg"; children: ReactNode }) {
  return <span aria-hidden className={cx("tile", tileTones[tone], size && `tile-${size}`)}>{children}</span>;
}

export function Avatar({ name, src, size }: { name: string; src?: string | null; size?: "sm" | "lg" | "xl" }) {
  const initials = name.split(/\s+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";
  return <span className={cx("avatar", size)} aria-hidden={!src}>{src ? <img src={src} alt={name} /> : initials}</span>;
}

export function ListGroup({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return <div className={cx("list", className)} role="list">{title && <p className="list-title">{title}</p>}{children}</div>;
}
/** One row of an inset list. Pass href for navigation, onClick for an action. */
export function ListRow({ href, onClick, icon, tile, title, sub, end, chevron = !!href, current }: { href?: string; onClick?: () => void; icon?: ReactNode; tile?: ReactNode; title: ReactNode; sub?: ReactNode; end?: ReactNode; chevron?: boolean; current?: boolean }) {
  const body = <>
    {tile}{!tile && icon}
    <span className="list-main"><b>{title}</b>{sub && <span>{sub}</span>}</span>
    {(end || chevron) && <span className="list-end">{end}{chevron && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>}</span>}
  </>;
  const cls = cx("list-row", !!tile && "has-tile");
  if (href) return <a role="listitem" className={cls} href={href} aria-current={current ? "page" : undefined}>{body}</a>;
  if (onClick) return <button role="listitem" type="button" className={cls} onClick={onClick}>{body}</button>;
  return <div role="listitem" className={cls}>{body}</div>;
}

export function Stat({ label, value, note, plum }: { label: string; value: ReactNode; note?: ReactNode; plum?: boolean }) {
  return <div className={cx("stat", plum && "plum")}><span>{label}</span><b>{value}</b>{note && <small>{note}</small>}</div>;
}

/** The 8 collaboration steps, shared by every role. See docs/03 section 8. */
export const steps = ["Posted", "Applied", "Selected", "Terms accepted", "Draft approved", "Posted live", "Verified", "Paid"] as const;
/** Fusio's signature: where a collaboration stands. `at` is the current step, 1 to 8. */
export function Thread({ at, label, note, ended }: { at: number; label?: ReactNode; note?: ReactNode; ended?: boolean }) {
  const name = steps[Math.min(Math.max(at, 1), 8) - 1];
  return <div role="group" aria-label={`Step ${at} of 8: ${name}`}>
    <div className={cx("thread", ended && "x")} aria-hidden>{steps.map((s, i) => <i key={s} className={i + 1 < at || (at === 8 && i === 7) ? "d" : i + 1 === at ? "c" : undefined} />)}</div>
    {(label !== undefined || note) && <div className="thread-l"><span>{label ?? <>Step {at} · <b>{name}</b></>}</span>{note && <span>{note}</span>}</div>}
  </div>;
}

export * from "./forms";
export * from "./controls";
export * from "./motion";
export * from "./feedback";
export * from "./icons";
