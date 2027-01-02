"use client";
import { Check, EnvelopeSimple, Eye, EyeSlash, Storefront, Users, VideoCamera } from "@fusio/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type InputHTMLAttributes, type ReactNode } from "react";
import type { Role } from "../../lib/role";
import { emailOpen } from "../../app/(app)/google";
import { useRole } from "../../app/(app)/role-switch";
import "./auth.css";

export const ROLE_COPY = {
  creator: { label: "Creator", title: "Creator sign in", sub: "Find paid and barter campaigns near you.", helper: "Next you set up your creator profile, then apply." },
  brand: { label: "Brand", title: "Brand sign in", sub: "Run campaigns for your own business.", helper: "Next you register your business. Publishing starts once it is verified." },
  agency: { label: "Agency", title: "Agency sign in", sub: "Publish campaigns and choose creators.", helper: "Next you register your business. Publishing starts once it is verified." },
} as const;

const trust = [["Verified publishers", "ID and business checked before publishing."], ["No platform fee today", "Brands pay creators directly."], ["Browse before signup", "See real pay and deadlines first."]];

const Framed = createContext(false);

/** The side panel and card around the sign-in pages. */
function Brand({ children, kept }: { children: ReactNode; kept?: ReactNode }) {
  // Log-in is one centred card: returning people do not need the pitch.
  const path = usePathname();
  const solo = path === "/login" || (!emailOpen && path === "/signup");
  return (
    <div className={solo ? "fa fa-brand fa-solo" : "fa fa-brand"}>
      {!solo && <section className="fa-brand-side block-plum">
        <h2>Quick connections.<br />Real collaborations.</h2>
        <p>Same city. Real pay. Zero DM chase.</p>
        <ul>{trust.map(([head, text]) => <li key={head}><b>{head}</b><p>{text}</p></li>)}</ul>
      </section>}
      <div className="fa-card card">{kept}{children}</div>
    </div>
  );
}

/** Used by the sign-in layout, so the panel stays put while the card's contents change. */
export function AuthFrame({ children, kept }: { children: ReactNode; kept?: ReactNode }) {
  return <Framed.Provider value><Brand kept={kept}>{children}</Brand></Framed.Provider>;
}

/** One centred column on every width, with no app navigation. */
export function AuthShell({ children, wide, promises = true, brand = false }: { children: ReactNode; wide?: boolean; promises?: boolean; brand?: boolean }) {
  const framed = useContext(Framed);
  if (brand) return framed ? <>{children}</> : <Brand>{children}</Brand>;
  return (
    <div className={wide ? "fa fa-wide" : "fa"}>
      <Link className="fa-logo" href="/home">fus<span>io</span></Link>
      <div className="fa-card card">{children}</div>
      {promises && <ul className="fa-trust muted small">{trust.map(([head, text]) => <li key={head}><b>{head}</b><span>{text}</span></li>)}</ul>}
    </div>
  );
}

/** With Google as the only way in, log-in and sign-up are the same card. The role is asked first; the Google button shows once it is picked. */
export function OneCard() {
  const [role, setRole] = useRole();
  return (<AuthShell brand promises={false}>
    <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
    <h1 className="title">Continue to <b>Fusio.</b></h1>
    <p className="muted">{role ? ROLE_COPY[role].sub : "New or returning, first tell us who you are."}</p>
    {/* The sign-in layout shows Google only when the card has .fa-pick-role. */}
    <div className={role ? "fa-pick-role" : "fa-ask-role"}>
      <p>I am a</p>
      <Roles role={role} onChange={setRole} />
    </div>
    {role && <p className="fa-terms muted small">By continuing, you confirm that you are 18 or over and agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>}
  </AuthShell>);
}

export function Roles({ role, onChange }: { role: Role | ""; onChange: (role: Role) => void }) {
  const all = ["creator", "brand", "agency"] as const;
  return (
    <div className="chips fa-roles" role="group" aria-label="I am joining as a">
      {all.map((r) => <button key={r} type="button" className="chip" aria-pressed={role === r} onClick={() => onChange(r)}>{ROLE_COPY[r].label}</button>)}
    </div>
  );
}

export function Field({ label, error, children, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; children?: ReactNode }) {
  const [show, setShow] = useState(false);
  const password = input.type === "password";
  const id = `au-${input.name}`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="fa-input">
        <input id={id} {...input} className="input" type={password && show ? "text" : input.type} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
        {password && <button type="button" className="btn btn-ghost btn-icon" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeSlash size={17} /> : <Eye size={17} />}</button>}
      </div>
      {error && <p id={`${id}-error`} className="err" role="alert">{error}</p>}
      {children}
    </div>
  );
}

export const emailError = (value: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address.");

export function Alert({ children }: { children: ReactNode }) {
  return <div className="alert al-err" role="alert"><p>{children}</p></div>;
}

export function Sent({ text, email, back }: { text: string; email: string; back: string }) {
  return (
    <AuthShell brand promises={false}>
      <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
      <h1 className="title">Check your email.</h1>
      <p className="muted" role="status">{text}</p>
      <p>Sent to <b>{email}</b></p>
      <p className="muted">Nothing arrived? Check spam, or wait a minute and try again.</p>
      <Link className="btn btn-primary btn-lg btn-block" href={back}>Back to sign in</Link>
    </AuthShell>
  );
}

const icons = { creator: VideoCamera, brand: Storefront, agency: Users, mail: EnvelopeSimple, check: Check };
export function Icon({ name }: { name: keyof typeof icons }) {
  const Glyph = icons[name];
  return <span className="fa-icon" aria-hidden><Glyph size={19} /></span>;
}
