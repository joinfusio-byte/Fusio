"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CaretRight, Heart, MapPin, Skeleton, Star, Storefront, Users, VideoCamera } from "@fusio/ui";
import { Logo } from "../../app/logo";
import { apiAll, toCard, type ApiCampaign } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { CampaignCard } from "../campaigns/card";
import { Fees, HowItWorks, SiteLinks } from "./content";
import { visitorLinks } from "../shell/nav";
import "./public.css";

// Without Supabase (local testing) there is nothing to sign in to.
const roles = [
  { as: "creator", anchor: "creators", name: "I'm a creator", text: "See paid deals near you. No follower minimum.", local: "/home" },
  { as: "brand", anchor: "brands", name: "Brand", text: "Hire local creators for your business", local: "/agency/new" },
  { as: "agency", anchor: "agencies", name: "Agency", text: "Run campaigns for many brands", local: "/agency/new" },
] as const;

/** The first screen for a new visitor. Signed-in people are sent straight on. */
export function PublicHome() {
  const [ready, setReady] = useState(!supabase);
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
  const hrefFor = (r: (typeof roles)[number]) => supabase ? `/signup?as=${r.as}` : r.local;
  return (
    <main className="pb">
      <header className="pb-nav">
        <Logo href="/" />
        <nav aria-label="Main">{visitorLinks.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
        <Link className="pb-login" href="/login">Log in</Link>
        <Link className="pb-signin" href="/signup">Get started</Link>
      </header>
      <section className="pb3-hero">
        <div className="pb3-left">
          <span className="pb3-logo"><img src="/favicon.svg" alt="" width={36} height={36} />Fusio</span>
          <h1>Quick connections.<br /><b>Real collaborations.</b></h1>
          <p className="pb3-lede">Same city. Real pay. Zero DM chase.</p>
          <div className="pb3-map" aria-hidden>
            <span className="pb3-road pb3-road-a" /><span className="pb3-road pb3-road-b" />
            <span className="pb3-pin pb3-pin-a"><i><Storefront size={13} /></i>Cafe</span>
            <span className="pb3-pin pb3-pin-b"><i><Star size={13} /></i>Salon</span>
            <span className="pb3-pin pb3-pin-c"><i><VideoCamera size={13} /></i>Boutique</span>
            <span className="pb3-pin pb3-pin-d"><i><Heart size={13} /></i>Gym</span>
            <span className="pb3-you"><MapPin size={26} /></span>
          </div>
          <div className="pb3-trust">
            <div><b>Verified brands</b>Checked before publishing</div>
            <div><b>Pay shown upfront</b>Terms before you apply</div>
            <div><b>No platform fee</b>Direct payment, today</div>
          </div>
        </div>
        <div className="pb3-panel">
          <h2>Join Fusio</h2>
          <p className="pb3-hint">Pick your side to get started.</p>
          <Link id="creators" className="pb3-role" href={hrefFor(roles[0])}>
            <span className="pb3-tile pb3-tile-lilac"><VideoCamera size={19} aria-hidden /></span>
            <span><b>I&apos;m a creator</b><small>See paid deals near you. No follower minimum.</small></span>
            <CaretRight size={20} aria-hidden />
          </Link>
          <Link id="brands" className="pb3-role" href={hrefFor(roles[1])}>
            <span className="pb3-tile pb3-tile-blush"><Storefront size={19} aria-hidden /></span>
            <span><b>I&apos;m a brand</b><small>Hire local creators for your business</small></span>
            <CaretRight size={20} aria-hidden />
          </Link>
          <Link id="agencies" className="pb3-role" href={hrefFor(roles[2])}>
            <span className="pb3-tile pb3-tile-sky"><Users size={19} aria-hidden /></span>
            <span><b>I&apos;m an agency</b><small>Run campaigns for many brands</small></span>
            <CaretRight size={20} aria-hidden />
          </Link>
          <Link className="pb3-browse" href="/discover">
            <span><b>Browse campaigns</b><small>No sign-up needed</small></span>
            <i><CaretRight size={18} aria-hidden /></i>
          </Link>
          <p className="pb3-login">Already have an account? <Link href="/login">Log in</Link></p>
        </div>
      </section>
      {(live?.length ?? 0) > 0 && (
        <section className="pb-section">
          <div className="pb-title"><h2>Open <b>now</b></h2><Link className="pb-quiet" href="/discover">View all</Link></div>
          <div className="pb-grid pb-swipe">{live!.slice(0, 3).map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
        </section>
      )}
      <HowItWorks />
      <Fees />
      <footer className="pb-foot"><SiteLinks /></footer>
    </main>
  );
}
