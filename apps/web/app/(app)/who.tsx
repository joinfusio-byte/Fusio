"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { devUser, users } from "../../lib/api";
import { supabase } from "../../lib/auth";

export function Who() {
  return supabase ? <Account /> : <Picker />;
}

function Account() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    const { data } = supabase!.auth.onAuthStateChange((_event, session) => setEmail(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!email) return <Link className="btn btn-soft" href="/login">Sign in</Link>;
  return <button type="button" className="btn btn-outline" title={email} onClick={() => supabase!.auth.signOut().then(() => location.assign("/login"))}>Sign out</button>;
}

/** Stand-in login picker, for local testing only. */
function Picker() {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  return <select className="input" style={{ width: "auto", minHeight: 44 }} aria-label="Test user" value={name} onChange={(e) => { localStorage.setItem(`dev-${side}`, e.target.value); location.reload(); }}>{users[side].map((u) => <option key={u}>{u}</option>)}</select>;
}
