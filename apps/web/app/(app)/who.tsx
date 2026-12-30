"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Select, ThemeToggle } from "@fusio/ui";
import { devUser, users } from "../../lib/api";
import { api, type Me } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";
import "./soft.css";

type Group = readonly [title: string, links: readonly (readonly [href: string, label: string])[]];
const groups: readonly Group[] = [
  ["You", [["/profile", "Profile"], ["/saved", "Saved campaigns"], ["/deliverables", "Deliverables"], ["/notifications", "Notifications"]]],
  ["Community", [["/circles", "Circles"], ["/communities", "Communities"]]],
  ["Business", [["/agency", "For agencies"]]],
];

export function Who() {
  return supabase ? <Account /> : <Picker />;
}

function Account() {
  const path = usePathname();
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>();
  const menu = useRef<HTMLDetailsElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [isPr, setIsPr] = useState(false);
  const creator = !path.startsWith("/agency") && !path.startsWith("/admin");
  useEffect(() => {
    if (email && creator) api<Me & { pr?: boolean }>("creator", "/me").then((me) => { setPhoto(me.creatorProfile?.photoUrl ?? null); setIsPr(!!me.pr); }, () => {});
  }, [email, creator]);
  useEffect(() => {
    const side = onAdmin();
    setAdmin(side);
    const { data } = authFor(side)!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, [path]);
  useEffect(() => { menu.current?.removeAttribute("open"); }, [path]);
  if (email === undefined) return null;
  if (!email) return <Link className="btn btn-soft" href={admin ? "/admin/login?next=/admin" : path.startsWith("/agency") ? "/login?as=agency" : "/login"}>Sign in</Link>;
  const out = <button type="button" className="btn btn-outline" onClick={() => turnOff(admin ? "admin" : "creator").catch(() => {}).then(() => authFor(admin)!.auth.signOut(admin ? { scope: "local" } : undefined)).then(() => location.assign(admin ? "/admin/login?next=/admin" : "/login"))}>Sign out</button>;
  // A PR account has no profile or community, so it only needs Sign out.
  if (!creator || admin || path === "/pr" || path.startsWith("/pr/")) return out;
  const close = () => menu.current?.removeAttribute("open");
  return (
    <details ref={menu} className="me-menu" onKeyDown={(e) => { if (e.key === "Escape") { close(); menu.current?.querySelector("summary")?.focus(); } }}>
      <summary aria-label="Account menu">{photo ? <img src={photo} alt="" width={36} height={36} /> : <b aria-hidden>{email[0]!.toUpperCase()}</b>}<span aria-hidden>▾</span></summary>
      <span className="me-shade" aria-hidden onClick={close} />
      <div>
        {isPr && <section><p className="me-group">PR work</p><Link href="/pr" onClick={close}>Your shortlists</Link></section>}
        {groups.map(([title, links]) => <section key={title}><p className="me-group">{title}</p>{links.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}</section>)}
        <section><p className="me-group">Settings</p><span className="me-theme">Theme <ThemeToggle /></span>{out}<button type="button" className="btn btn-outline me-close" onClick={close}>Close</button></section>
      </div>
    </details>
  );
}

/** Stand-in login picker, for local testing only. */
function Picker() {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  return <div className="who-pick"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>;
}
