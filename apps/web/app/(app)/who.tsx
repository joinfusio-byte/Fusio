"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Select } from "@fusio/ui";
import { devUser, users } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { turnOff } from "../../lib/push";

export function Who() {
  return supabase ? <Account /> : <Picker />;
}

function Account() {
  const admin = usePathname().startsWith("/admin");
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    const { data } = supabase!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!email) return <Link className="btn btn-soft" href={admin ? "/login?next=/admin" : "/login"}>Sign in</Link>;
  return <button type="button" className="btn btn-outline" onClick={() => turnOff("creator").catch(() => {}).then(() => supabase!.auth.signOut()).then(() => location.assign("/login"))}>Sign out</button>;
}

/** Stand-in login picker, for local testing only. */
function Picker() {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  return <div className="who-pick"><Select key={name} aria-label="Test user" defaultValue={name} options={users[side]} onChange={(v) => { localStorage.setItem(`dev-${side}`, v); location.reload(); }} /></div>;
}
