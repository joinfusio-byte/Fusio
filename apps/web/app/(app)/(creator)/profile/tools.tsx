"use client";
import Link from "next/link";
import { api, useLoad } from "../../../../lib/api";
import type { Summary } from "../../passport-view";
import "../../../../features/profile/profile.css";

const load = async () => {
  const [passport, kit, invoices] = await Promise.all([api<{ summary: Summary }>("creator", "/me/passport"), api<{ code: string | null }>("creator", "/me/kit"), api<{ items: unknown[] }>("creator", "/me/invoices")]);
  return { done: passport.summary.completed, on: !!kit.code, invoices: invoices.items.length };
};

/** The three tools, each with its state in plain view. */
export function CreatorTools() {
  const { data, error } = useLoad(load);
  const tools = [
    ["/profile/passport", "Work Passport", "Your finished work, stamp by stamp", data && `${data.done} ${data.done === 1 ? "stamp" : "stamps"}`],
    ["/profile/kit", "Media kit", "A link to send to brands", data && (data.on ? "On" : "Off")],
    ["/profile/invoices", "Invoices", "Make one and save it as PDF", data && `${data.invoices} made`],
  ] as const;
  return (
    <section className="card col" aria-label="Creator tools">
      <h2>Your tools</h2>
      <ul className="tl-tools">{tools.map(([href, title, text, state]) => <li key={href}><Link href={href}><span><b>{title}</b><small>{text}</small></span>{state && <span className={state === "On" ? "tl-state on" : "tl-state"}>{state}</span>}</Link></li>)}</ul>
      {error && <p className="tl-muted">The status could not be loaded.</p>}
    </section>
  );
}

/** Says the profile is needed before a tool can be used. */
export const NeedsProfile = ({ title }: { title: string }) => (
  <div className="tl">
    <h1>{title}</h1>
    <p>Set up your creator profile first.</p>
    <Link className="btn btn-primary" href="/profile">Set up profile</Link>
  </div>
);
