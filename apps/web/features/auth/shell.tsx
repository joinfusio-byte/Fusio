"use client";
import { Check, UserRound, EnvelopeSimple, Eye, EyeSlash, Heart, Lock, MapPin, Star, Storefront, Users, VideoCamera } from "@fusio/ui";
import Link from "next/link";
import { createContext, useContext, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import type { Role } from "../../lib/role";
import "./auth.css";

export const ROLE_COPY = {
  creator: { label: "Creator", title: "Creator sign in", sub: "Find paid and barter campaigns near you.", helper: "Next you set up your creator profile, then apply." },
  brand: { label: "Brand", title: "Brand sign in", sub: "Run campaigns for your own business.", helper: "Next you register your business. Publishing starts once it is verified." },
  agency: { label: "Agency", title: "Agency sign in", sub: "Publish campaigns and choose creators.", helper: "Next you register your business. Publishing starts once it is verified." },
} as const;

const trust = [["Verified publishers", "ID and business checked before publishing."], ["No platform fee today", "Payment is direct between you and the brand."], ["Browse before signup", "See real pay and deadlines first."]];

const Framed = createContext(false);

/** The side panel and card around the sign-in pages. */
function Brand({ children, kept }: { children: ReactNode; kept?: ReactNode }) {
  return (
    <div className="fa fa-brand">
      <section className="fa-brand-side">
        <Link className="fa-brand-logo" href="/"><img src="/favicon.svg" alt="" width={36} height={36} />Fusio</Link>
        <p className="fa-brand-head" aria-hidden>Quick connections.<br /><b>Real collaborations.</b></p>
        <p aria-hidden>Same city. Real pay. Zero DM chase.</p>
        <div className="fw-map" aria-hidden>
          <span className="fw-road fw-road-a" /><span className="fw-road fw-road-b" />
          <span className="fw-pin fw-pin-a"><i><Storefront size={13} /></i>Cafe</span>
          <span className="fw-pin fw-pin-b"><i><Star size={13} /></i>Salon</span>
          <span className="fw-pin fw-pin-c"><i><VideoCamera size={13} /></i>Boutique</span>
          <span className="fw-pin fw-pin-d"><i><Heart size={13} /></i>Gym</span>
          <span className="fw-you"><MapPin size={24} /></span>
        </div>
        <div className="fa-trust-strip" aria-hidden>
          <div><b>Verified brands</b>Checked before publishing</div>
          <div><b>Pay shown upfront</b>Terms before you apply</div>
          <div><b>No platform fee</b>Direct payment, today</div>
        </div>
      </section>
      <div className="fa-card">{kept}{children}</div>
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
      <div className="fa-card">{children}</div>
      {promises && <ul className="fa-trust">{trust.map(([head, text]) => <li key={head}><b>{head}</b><span>{text}</span></li>)}</ul>}
    </div>
  );
}

export function Roles({ role, onChange }: { role: Role; onChange: (role: Role) => void }) {
  const all = ["creator", "brand", "agency"] as const;
  // Slides only after a click, so arriving with a role already picked does not animate.
  const [moved, setMoved] = useState(false);
  return (
    <div className={moved ? "fa-roles fa-roles-moved" : "fa-roles"} style={{ "--at": Math.max(0, all.findIndex((r) => r === role)) } as CSSProperties} role="group" aria-label="I am joining as a">
      {all.map((r) => <button key={r} type="button" aria-pressed={role === r} onClick={() => { setMoved(true); onChange(r); }}>{ROLE_COPY[r].label}</button>)}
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
        <span className="fa-field-icon" aria-hidden>{password ? <Lock size={17} /> : input.autoComplete === "name" ? <UserRound size={17} /> : <EnvelopeSimple size={17} />}</span>
        <input id={id} {...input} type={password && show ? "text" : input.type} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
        {password && <button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeSlash size={17} /> : <Eye size={17} />}</button>}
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
    <AuthShell brand promises={false}>
      <Link className="fa-mobile-logo" href="/"><img src="/favicon.svg" alt="" width={34} height={34} />Fusio</Link>
      <h1 className="fa-welcome">Check your <b>email.</b></h1>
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
  return <span className="fa-icon" aria-hidden><Glyph size={19} /></span>;
}
