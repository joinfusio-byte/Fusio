"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Select } from "@fusio/ui";
import { devUser, users } from "../../lib/api";
import { authFor, onAdmin, supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";

export function Who() {
  return supabase ? <Account /> : <Picker />;
}

function Account() {
  const path = usePathname();
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    const side = onAdmin();
    setAdmin(side);
    setEmail(null);
    const { data } = authFor(side)!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, [path]);
  if (!email) return <Link className="btn btn-soft" href={admin ? "/admin/login?next=/admin" : path.startsWith("/agency") ? "/login?as=agency" : "/login"}>Sign in</Link>;
  return <button type="button" className="btn btn-outline" onClick={() => turnOff(admin ? "admin" : "creator").catch(() => {}).then(() => authFor(admin)!.auth.signOut(admin ? { scope: "local" } : undefined)).then(() => location.assign(admin ? "/admin/login?next=/admin" : "/login"))}>Sign out</button>;
}

/** Stand-in login picker, for local testing only. */
function Picker() {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  return <div className="who-pick"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>;
}
