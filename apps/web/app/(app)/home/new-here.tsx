"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/auth";

const KEY = "new-here-closed";

/** The creator or agency choice for someone signed out who came straight to Home. Campaigns stay readable. */
export function NewHere() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem(KEY)) return; } catch { /* storage blocked: show it */ }
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setShow(!session));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!show) return null;
  const close = () => {
    try { localStorage.setItem(KEY, "1"); } catch { /* closes for this visit only */ }
    setShow(false);
  };
  return (
    <section className="card col" aria-label="New to Fusio">
      <h2>New to Fusio? Choose how you will use it</h2>
      <div className="grid g2">
        <Link className="btn btn-primary" href="/login?as=creator">Continue as creator</Link>
        <Link className="btn btn-outline" href="/login?as=agency">Continue as agency</Link>
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={close}>Just browse</button>
    </section>
  );
}
