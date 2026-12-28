"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { devUser, users } from "../../lib/api";

/** Stand-in login picker, for local testing only. */
export function Who() {
  const side = usePathname().startsWith("/agency") ? "agency" : "creator";
  const [name, setName] = useState("");
  useEffect(() => setName(devUser(side)), [side]);
  return <select className="input" style={{ width: "auto", minHeight: 44 }} aria-label="Test user" value={name} onChange={(e) => { localStorage.setItem(`dev-${side}`, e.target.value); location.reload(); }}>{users[side].map((u) => <option key={u}>{u}</option>)}</select>;
}
