"use client";
import { Check, EnvelopeSimple, Storefront, Users, VideoCamera } from "@fusio/ui";
import Link from "next/link";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import type { Role } from "../../lib/role";
import "./auth.css";

export const ROLE_COPY = {
  creator: { label: "Creator", title: "Creator sign in", sub: "Find paid and barter campaigns near you.", helper: "Next you set up your creator profile, then apply." },
  brand: { label: "Brand", title: "Brand sign in", sub: "Run campaigns for your own business.", helper: "Next you register your business. Publishing starts once it is verified." },
  agency: { label: "Agency", title: "Agency sign in", sub: "Publish campaigns and choose creators.", helper: "Next you register your business. Publishing starts once it is verified." },
} as const;

const trust = [["Verified publishers", "ID and business checked before publishing."], ["No platform fee today", "Payment is direct between you and the brand."], ["Browse before signup", "See real pay and deadlines first."]];

/** One centred column on every width, with no app navigation. */
export function AuthShell({ children, wide, promises = true }: { children: ReactNode; wide?: boolean; promises?: boolean }) {
  return (
    <div className={wide ? "fa fa-wide" : "fa"}>
      <Link className="fa-logo" href="/home">fus<span>io</span></Link>
      <div className="fa-card">{children}</div>
      {promises && <ul className="fa-trust">{trust.map(([head, text]) => <li key={head}><b>{head}</b><span>{text}</span></li>)}</ul>}
    </div>
  );
}

export function Roles({ role, onChange }: { role: Role; onChange: (role: Role) => void }) {
  return (
    <div className="fa-roles" role="group" aria-label="I am joining as a">
      {(["creator", "brand", "agency"] as const).map((r) => <button key={r} type="button" aria-pressed={role === r} onClick={() => onChange(r)}>{ROLE_COPY[r].label}</button>)}
    </div>
  );
}

export function Field({ label, error, children, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; children?: ReactNode }) {
  const [show, setShow] = useState(false);
  const password = input.type === "password";
  const id = `au-${input.name}`;
  return (
    <div className="fa-field">
      <label htmlFor={id}>{label}</label>
      <div className="fa-input">
        <input id={id} {...input} type={password && show ? "text" : input.type} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
        {password && <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>}
      </div>
      {error && <p id={`${id}-error`} className="fa-error" role="alert">{error}</p>}
      {children}
    </div>
  );
}

export const emailError = (value: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address.");

export function Alert({ children }: { children: ReactNode }) {
  return <div className="fa-alert" role="alert"><p>{children}</p></div>;
}

export function Sent({ text, email, back }: { text: string; email: string; back: string }) {
  return (
    <AuthShell promises={false}>
      <h1>Check your email</h1>
      <p className="fa-sub" role="status">{text}</p>
      <p>Sent to <b>{email}</b></p>
      <p className="fa-sub">Nothing arrived? Check spam, or wait a minute and try again.</p>
      <Link className="fa-button" href={back}>Back to sign in</Link>
    </AuthShell>
  );
}

const icons = { creator: VideoCamera, brand: Storefront, agency: Users, mail: EnvelopeSimple, check: Check };
export function Icon({ name }: { name: keyof typeof icons }) {
  const Glyph = icons[name];
  return <span className="fa-icon" aria-hidden><Glyph size={24} /></span>;
}
