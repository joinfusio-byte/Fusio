"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Skeleton, ThemeToggle } from "@fusio/ui";
import { BlurFade, BorderBeam } from "../../components/ui/magic";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { Logo } from "../../app/logo";
import { apiAll, toCard, type ApiCampaign } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { CampaignCard } from "../campaigns/card";
import { Fees, HowItWorks, SiteLinks } from "./content";
import "./public.css";

// Without Supabase (local testing) there is nothing to sign in to.
const roles = [
  { as: "creator", anchor: "creators", name: "Creator", text: "Find campaigns, see the terms first and follow each application.", local: "/home" },
  { as: "brand", anchor: "brands", name: "Brand", text: "Run campaigns for your own business.", local: "/agency/new" },
  { as: "agency", anchor: "agencies", name: "Agency", text: "Manage campaigns and choose creators.", local: "/agency/new" },
] as const;

/** The first screen for a new visitor. Signed-in people are sent straight on. */
export function PublicHome() {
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
  if (!ready) return <main className="pb" aria-busy="true"><Skeleton /></main>;
  const role = roles.find((r) => r.as === as)!;
  const href = supabase ? `/login?as=${role.as}` : role.local;
  const cta = <Link className="btn btn-primary" href={href}>Continue as {role.as}</Link>;
  const browse = <Link className="pb-quiet" href="/discover">Browse campaigns without signing up</Link>;
  const first = live?.[0];
  return (
    <main className="pb">
      <header className="pb-nav">
        <Logo href="/" />
        <nav aria-label="Main"><Link href="/discover">Campaigns</Link><Link href="/brand">For brands</Link><a href="#how">How it works</a></nav>
        <ThemeToggle />
        <Link className="pb-quiet" href="/login">Sign in</Link>
      </header>
      <section className="pb-hero">
        <BlurFade>
          <h1>Creator campaigns, <b>without the DM chase.</b></h1>
          <p>See pay, deliverables and deadline before you apply. Verified businesses, direct payment, no platform fee today.</p>
          <div id="join" className="pb-roles">
            <p id="join-label">I am joining as a</p>
            <RadioGroup value={as} onValueChange={setAs} aria-labelledby="join-label">
              {roles.map((r) => <RadioGroupItem key={r.as} id={r.anchor} value={r.as}><b>{r.name}</b><small>{r.text}</small></RadioGroupItem>)}
            </RadioGroup>
          </div>
          <div className="pb-actions">{cta}{browse}</div>
        </BlurFade>
        <BlurFade delay={120}>
          <div className="pb-feature">
            {live === undefined ? <Skeleton /> : first ? <CampaignCard c={toCard(first)} heading="h2" /> : (
              <article className="pb-card"><h2>No open campaigns right now</h2><p>New campaigns appear here once a verified business publishes one.</p><Link className="pb-quiet" href="/brand">Post a campaign</Link></article>
            )}
            {live !== undefined && <BorderBeam />}
          </div>
        </BlurFade>
      </section>
      {(live?.length ?? 0) > 1 && (
        <section className="pb-section">
          <div className="pb-title"><h2>Open <b>now</b></h2><Link className="pb-quiet" href="/discover">View all</Link></div>
          <div className="pb-grid pb-swipe">{live!.slice(1, 4).map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
        </section>
      )}
      <HowItWorks />
      <Fees />
      <footer className="pb-foot"><SiteLinks /></footer>
      <div className="pb-sticky">{cta}{browse}</div>
    </main>
  );
}
