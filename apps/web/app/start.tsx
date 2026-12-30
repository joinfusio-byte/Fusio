"use client";
import { Skeleton } from "@fusio/ui";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@fusio/ui";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { CampaignCard } from "./card";
import { Fees, HowItWorks, SiteLinks } from "./intro";
import { Logo } from "./logo";
import { apiAll, toCard, type ApiCampaign } from "../lib/api";
import { supabase } from "../lib/auth";

// Without Supabase (local testing) there is nothing to sign in to.
const roles = [
  { as: "creator", anchor: "creators", name: "Creator", text: "Find campaigns near you and apply.", local: "/home" },
  { as: "brand", anchor: "brands", name: "Brand", text: "Run campaigns for your own business.", local: "/agency/new" },
  { as: "agency", anchor: "agencies", name: "Agency", text: "Manage campaigns and choose creators.", local: "/agency/new" },
] as const;
const areas = ["RS Puram", "Peelamedu", "Saibaba Colony"];

/** The first screen for a new visitor. Signed-in people are sent straight on. */
export function Start() {
  const [ready, setReady] = useState(!supabase);
  const [as, setAs] = useState<string>("creator");
  const [live, setLive] = useState<ApiCampaign[]>();
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => {
      if (data.session && !location.hash) location.replace("/welcome");
      else setReady(true);
    }, () => setReady(true));
    // A failed request only hides the live sections.
    apiAll<ApiCampaign>("creator", "/campaigns").then((r) => setLive(r.items), () => setLive([]));
  }, []);
  if (!ready) return <main className="lp" aria-busy="true"><Skeleton /></main>;
  const role = roles.find((r) => r.as === as)!;
  const href = supabase ? `/login?as=${role.as}` : role.local;
  const cta = <Link className="btn btn-primary lp-cta" href={href}>Continue as {role.as}</Link>;
  const browse = <Link className="lp-quiet" href="/discover">Browse campaigns first, no signup needed</Link>;
  const first = live?.[0];
  return (
    <main className="lp">
      <header className="lp-nav">
        <Logo href="/" />
        <nav aria-label="Main"><Link href="/discover">Campaigns</Link><a href="#creators">For creators</a><Link href="/brand">For brands</Link><a href="#how">How it works</a></nav>
        <ThemeToggle />
        <Link className="lp-quiet" href="/login">Sign in</Link>
        <a className="lp-join" href="#join">Join Fusio</a>
      </header>
      <section className="lp-hero">
        <div className="lp-copy">
          <p className="lp-kicker"><i aria-hidden />Paid &amp; barter campaigns · Coimbatore first</p>
          <h1>Creator campaigns in <mark>Coimbatore</mark>, without the DM chase.</h1>
          <p>Quick connections. Real collaborations. See pay, deliverables and deadline before you apply.</p>
          <div id="join" className="lp-roles">
            <p id="join-label">I am joining as a</p>
            <RadioGroup value={as} onValueChange={setAs} aria-labelledby="join-label">
              {roles.map((r) => (
                <RadioGroupItem key={r.as} id={r.anchor} value={r.as}><b>{r.name}</b><small>{r.text}</small></RadioGroupItem>
              ))}
            </RadioGroup>
          </div>
          <div className="lp-actions">{cta}{browse}</div>
          <ul>
            <li><b>Verified publishers.</b> Our team approves each business before it can publish.</li>
            <li><b>No platform fee today.</b> Payment is direct between you and the brand.</li>
          </ul>
        </div>
        <div className="lp-map">
          <div className="lp-pins" role="group" aria-label="Browse by area">
            <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden><path d="M0 46 30 34 58 36 100 20M22 0 30 34 40 60M58 36 72 60M58 36 52 0" /></svg>
            {areas.map((a) => <Link key={a} href={`/discover?area=${encodeURIComponent(a)}`}>{a}</Link>)}
          </div>
          {live === undefined ? <div className="lp-skeleton skel" /> : first ? <CampaignCard c={toCard(first)} heading="h2" /> : (
            <article className="card lp-example">
              <span className="badge">Example campaign</span>
              <h2>Cafe Aroma, RS Puram</h2>
              <strong>₹3,000 paid</strong>
              <p>1 reel + 2 stories</p>
              <p>Apply by Friday · 5K+ followers · Barter also listed</p>
            </article>
          )}
        </div>
      </section>
      {!!live?.length && (
        <section className="lp-section">
          <div className="home-head"><h2>Live campaigns near you</h2><Link href="/discover">View all</Link></div>
          <div className="grid g3">{live.slice(0, 3).map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
        </section>
      )}
      <div className="lp-section">
        <HowItWorks />
        <section className="card col"><h2>For creators</h2><p>Find campaigns near you, see the terms first and follow each application.</p></section>
        <Fees />
        <footer className="row lp-foot"><SiteLinks /><a href="mailto:joinfusio@gmail.com">joinfusio@gmail.com</a></footer>
      </div>
      <div className="lp-sticky">{cta}{browse}</div>
    </main>
  );
}
