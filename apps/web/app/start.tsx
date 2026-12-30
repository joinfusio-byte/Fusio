"use client";
import Link from "next/link";
import { useEffect } from "react";
import { ThemeToggle } from "@fusio/ui";
import { Fees, HowItWorks, SiteLinks } from "./intro";
import { supabase } from "../lib/auth";

/** What a new visitor sees at the app's link: pick a side, then sign in. Signed-in people are sent straight on. */
export function Start() {
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => { if (data.session && !location.hash) location.replace("/welcome"); });
  }, []);
  // Without Supabase (local testing) there is nothing to sign in to.
  const sides = [
    { id: "creators", title: "I am a creator", text: "Find paid and barter campaigns near you and apply.", cta: "Continue as creator", href: supabase ? "/login?as=creator" : "/home" },
    { id: "agencies", title: "I am an agency", text: "Publish campaigns and choose creators. Publishing starts once you are verified.", cta: "Continue as agency", href: supabase ? "/login?as=agency" : "/agency/new" },
    { id: "brands", title: "Brand / local business", text: "Run campaigns with local creators for your own business.", cta: "Continue as brand", href: supabase ? "/login?as=brand" : "/agency/new" },
  ];
  return (
    <main className="start">
      <div className="row" style={{ justifyContent: "space-between" }}><span className="brand">Fusio</span><ThemeToggle /></div>
      <h1>Creator campaigns in Coimbatore</h1>
      <p className="muted">Paid and barter campaigns that connect creators with agencies, brands and local businesses.</p>
      <h2>How will you use Fusio?</h2>
      <div className="col">{sides.map((s) => (
        <Link key={s.id} id={s.id} className="card role" href={s.href}>
          <h3>{s.title}</h3>
          <p className="muted small">{s.text}</p>
          <span className="cta">{s.cta}</span>
        </Link>
      ))}</div>
      <HowItWorks />
      <Fees />
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <Link className="btn btn-ghost" href="/home">Browse campaigns first</Link>
        <Link className="btn btn-outline" href="/login">I already have an account</Link>
      </div>
      <p className="row small" style={{ flexWrap: "wrap" }}><SiteLinks /></p>
    </main>
  );
}
