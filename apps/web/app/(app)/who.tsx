"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Select, ThemeToggle } from "@fusio/ui";
import { devUser, users } from "../../lib/api";
import { api, type Me } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";

export function Who() {
  return supabase ? <Account /> : <Picker />;
}

function Account() {
  const path = usePathname();
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>();
  const menu = useRef<HTMLDetailsElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const creator = !path.startsWith("/agency") && !path.startsWith("/admin");
  useEffect(() => {
    if (email && creator) api<Me>("creator", "/me").then((me) => setPhoto(me.creatorProfile?.photoUrl ?? null), () => {});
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
  return (
    <details ref={menu} className="me-menu">
      <summary aria-label="Account menu">{photo ? <img src={photo} alt="" width={36} height={36} /> : <b aria-hidden>{email[0]!.toUpperCase()}</b>}<span aria-hidden>▾</span></summary>
      <div><Link href="/profile">Profile</Link><Link href="/communities">Community</Link><Link href="/agency">For agencies</Link><span className="me-theme">Theme <ThemeToggle /></span>{out}</div>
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
