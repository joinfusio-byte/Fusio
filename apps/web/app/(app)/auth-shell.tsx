"use client";
import Link from "next/link";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import type { Role } from "../../lib/role";
import "./auth.css";

export const ROLE_COPY = {
  creator: { label: "Creator", title: "Creator sign in", sub: "Find paid and barter campaigns near you.", helper: "Next you set up your creator profile, then apply." },
  brand: { label: "Brand", title: "Brand sign in", sub: "Run campaigns for your own business.", helper: "Next you register your business. Publishing starts once it is verified." },
  agency: { label: "Agency", title: "Agency sign in", sub: "Publish campaigns and choose creators.", helper: "Next you register your business. Publishing starts once it is verified." },
} as const;

const Logo = () => <Link className="au-logo" href="/home">fus<span>io</span></Link>;
const Kicker = () => <p className="au-kicker"><i aria-hidden="true" />Paid &amp; barter · Coimbatore first</p>;

/** Split screen on wide displays; header band, form and bottom button on phones. */
export function AuthShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="au">
      <aside className="au-brand">
        <Logo />
        <Kicker />
        <h2>Quick connections.<br /><span className="au-hl">Real collaborations.</span></h2>
        <p className="au-brand-sub">Tamil or English campaigns, with pay, deliverables and deadline agreed before work begins.</p>
        <div className="au-example">
          <span className="au-example-label">EXAMPLE CAMPAIGN</span>
          <div className="au-example-top">
            <span className="au-avatar" aria-hidden="true">CA</span>
            <div><p className="au-example-name">Cafe Aroma</p><p className="au-example-meta">RS Puram · <span>✓ Verified</span></p></div>
            <p className="au-pay"><strong>₹3,000</strong><span>paid</span></p>
          </div>
          <p className="au-deliver">1 reel + 2 stories</p>
          <div className="au-chips"><span>Apply by Friday</span><span>5K+ followers</span><span>Barter also listed</span></div>
        </div>
        <div className="au-pins" role="group" aria-label="Campaign areas in Coimbatore">
          {["RS Puram", "Peelamedu", "Saibaba Colony"].map((area, i) => <span key={area} className={i ? "au-pin" : "au-pin hot"}><i aria-hidden="true" />{area}</span>)}
        </div>
        <ul className="au-trust">
          {[["Verified publishers", "ID and business checked before publishing."], ["No platform fee today", "payment is direct between you and the brand."], ["Browse campaigns before signup", "see real pay and deadlines first."]].map(([head, text]) =>
            <li key={head}><span className="au-tick" aria-hidden="true">✓</span><span><b>{head}</b> — {text}</span></li>)}
        </ul>
        <p className="au-foot">Fusio · Coimbatore</p>
      </aside>
      <div className="au-main">
        <div className="au-scroll">
          <div className="au-band">
            <Logo />
            <p className="au-tag">Quick connections. <span className="au-hl">Real collaborations.</span></p>
            <Kicker />
          </div>
          <div className="au-wrap">{children}</div>
        </div>
        {footer && <div className="au-bottom">{footer}</div>}
      </div>
    </div>
  );
}

export function Roles({ role, onChange }: { role: Role; onChange: (role: Role) => void }) {
  return (
    <div className="au-roles" role="group" aria-label="I am joining as a">
      {(["creator", "brand", "agency"] as const).map((r) => <button key={r} type="button" aria-pressed={role === r} onClick={() => onChange(r)}>{ROLE_COPY[r].label}</button>)}
    </div>
  );
}

export function Field({ label, error, children, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; children?: ReactNode }) {
  const [show, setShow] = useState(false);
  const password = input.type === "password";
  const id = `au-${input.name}`;
  return (
    <div className="au-field">
      <label className="au-label" htmlFor={id}>{label}</label>
      <div className="au-input">
        <input id={id} {...input} type={password && show ? "text" : input.type} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
        {password && <button type="button" className="au-show" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>}
      </div>
      {error && <p id={`${id}-error`} className="au-field-error" role="alert"><span aria-hidden="true">⚠</span><span>{error}</span></p>}
      {children}
    </div>
  );
}

export const emailError = (value: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address.");

export function Alert({ children }: { children: ReactNode }) {
  return <div className="au-alert" role="alert"><span aria-hidden="true">!</span><p>{children}</p></div>;
}

export function Sent({ text, email, back }: { text: string; email: string; back: string }) {
  return (
    <AuthShell footer={<Link className="au-primary" href={back}>Back to sign in</Link>}>
      <div className="au-badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M3 7l9 6 9-6" /></svg></div>
      <h1>Check your email</h1>
      <p className="au-sub" role="status">{text}</p>
      <p className="au-sent">Sent to <b>{email}</b></p>
      <p className="au-sub au-small">Nothing arrived? Check spam, or wait a minute and try again.</p>
      <p className="au-switch au-left"><Link className="au-link" href={back}>Back to sign in</Link></p>
    </AuthShell>
  );
}
