"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Barbell, Briefcase, Buildings, CheckCircle, Coffee, CurrencyInr, MapPin, Scissors, ShieldCheck, Skeleton, TShirt, UserRound } from "@fusio/ui";
import { apiAll, toCard, type ApiCampaign } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { CampaignCard } from "../campaigns/card";
import { Shell } from "../shell/shell";
import "./home.css";

const cities = ["Coimbatore", "Tirupur", "Salem", "Erode", "Chennai"] as const;
const genres = ["Food", "Beauty", "Fashion", "Lifestyle", "Travel", "Fitness", "Education", "Technology"] as const;

// Without Supabase (local testing) each role goes straight to its screen.
const roles = [
  { as: "creator", local: "/home", label: "I'm a creator", hint: "Find paid campaigns in your city", icon: UserRound, tone: "" },
  { as: "brand", local: "/agency/new?as=brand", label: "I'm a brand", hint: "Hire local creators directly", icon: Buildings, tone: "tile-blush" },
  { as: "agency", local: "/agency", label: "I'm an agency", hint: "Run campaigns for many brands", icon: Briefcase, tone: "tile-ground" },
] as const;
const hrefFor = (r: (typeof roles)[number]) => (supabase ? `/signup?as=${r.as}` : r.local);

const trust = [
  [CheckCircle, "Verified brands"],
  [CurrencyInr, "Pay upfront and clear"],
  [ShieldCheck, "No platform fee"],
] as const;

const faq = [
  ["Does Fusio take a fee?", "No platform fee today. Fusio does not hold or move money. Brands pay creators directly by UPI or bank, and the app records each step."],
  ["When is my phone number shared?", "Only after you are selected for a campaign, and only with the team running it. Never on a public profile."],
  ["Who checks brands and agencies?", "Our team checks business proof before any brand or agency can post a campaign or contact creators."],
] as const;

/** The city map: the places a creator might work with, around the city pin. */
function CityMap() {
  return (
    <div className="hm-map" aria-hidden>
      <svg className="hm-roads" viewBox="0 0 600 560" preserveAspectRatio="xMidYMid slice">
        <rect className="m-ground" width="600" height="560" />
        <path className="m-water" d="M-10 430 C 110 390 190 480 310 440 S 520 370 610 410 L 610 480 C 500 440 420 510 310 500 S 100 460 -10 490Z" />
        <path className="m-park" d="M380 -10 L 420 130 L 610 160 L 610 -10Z" />
        <path className="m-park" d="M40 200 h110 v80 h-110Z" />
        <g className="m-road">
          <path d="M-10 130 C 150 150 250 95 400 135 S 560 190 610 180" strokeWidth="14" />
          <path d="M80 -10 C 100 130 170 210 160 340 S 200 500 240 570" strokeWidth="14" />
          <path d="M-10 310 C 130 300 280 340 420 300 S 560 260 610 270" strokeWidth="12" />
          <path d="M420 -10 C 390 110 410 230 380 340 S 420 490 450 570" strokeWidth="12" />
          <path d="M-10 225 L 610 215" strokeWidth="6" /><path d="M270 -10 L 258 570" strokeWidth="6" />
          <path d="M-10 390 L 610 345" strokeWidth="6" /><path d="M530 -10 L 512 570" strokeWidth="6" />
        </g>
        <g className="m-link"><path d="M300 280 Q 220 210 150 150" /><path d="M300 280 Q 390 200 460 140" /><path d="M300 280 Q 210 360 150 420" /><path d="M300 280 Q 400 370 460 410" /></g>
      </svg>
      <span className="hm-pin p1"><i><Coffee weight="fill" /></i>Café</span>
      <span className="hm-pin p2"><i className="b"><Scissors weight="fill" /></i>Salon</span>
      <span className="hm-pin p3"><i className="b"><TShirt weight="fill" /></i>Boutique</span>
      <span className="hm-pin p4"><i><Barbell weight="fill" /></i>Gym</span>
      <span className="hm-hub"><i><MapPin weight="fill" /></i><b>Coimbatore</b></span>
    </div>
  );
}

function JoinPanel() {
  return (
    <aside className="hm-join" aria-labelledby="hm-join-title">
      <h2 id="hm-join-title">Join Fusio</h2>
      <p className="muted">One account, one role. Free during launch.</p>
      <ul className="hm-roles">
        {roles.map((r) => (
          <li key={r.as}>
            <Link className="hm-role" href={hrefFor(r)}>
              <span className={`tile ${r.tone}`} aria-hidden><r.icon size={22} /></span>
              <span className="hm-role-t"><b>{r.label}</b><span>{r.hint}</span></span>
              <ArrowRight size={20} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Link className="btn btn-secondary btn-block" href="/discover">Browse campaigns</Link>
      <p className="hm-login">Already have an account? <Link className="link" href="/login">Log in</Link></p>
    </aside>
  );
}

/** The first screen for a new visitor. Signed-in people are sent straight on. */
export function PublicHome() {
  const [ready, setReady] = useState(!supabase);
  const [live, setLive] = useState<ApiCampaign[]>();
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => {
      if (data.session && !location.hash) location.replace("/welcome");
      else setReady(true);
    }, () => setReady(true));
    apiAll<ApiCampaign>("creator", "/campaigns").then((r) => setLive(r.items), () => setLive([]));
  }, []);

  const footer = (
    <footer className="hm-foot">
      <div className="hm-foot-brand"><b>fusio</b><span>Quick connections. Real collaborations.</span><span className="muted">{cities.join(" · ")}</span></div>
      <nav aria-label="Marketplace"><b>Marketplace</b><Link href="/discover">Campaigns</Link><Link href="/circles">Circles</Link></nav>
      <nav aria-label="Join"><b>Join</b><Link href={hrefFor(roles[0])}>Creators</Link><Link href={hrefFor(roles[1])}>Brands</Link><Link href={hrefFor(roles[2])}>Agencies</Link></nav>
      <nav aria-label="Company"><b>Company</b><Link href="/#fees">Fees</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><a href="mailto:joinfusio@gmail.com">Contact</a></nav>
    </footer>
  );

  if (!ready) return <Shell footer={null}><div className="page" aria-busy="true"><Skeleton /></div></Shell>;
  return (
    <Shell footer={footer}>
      <div className="hm">
        <section className="hm-hero" aria-labelledby="hm-title">
          <div className="hm-stage">
            <CityMap />
            <div className="hm-copy">
              <span className="hm-live"><i aria-hidden />Now in Coimbatore</span>
              <h1 id="hm-title" className="display">Quick connections. <b>Real collaborations.</b></h1>
              <p className="hm-sub">Same city. Real pay. Zero DM chase.</p>
              <ul className="hm-trust" aria-label="Why Fusio">
                {trust.map(([Icon, text]) => <li key={text}><Icon weight="fill" aria-hidden />{text}</li>)}
              </ul>
            </div>
          </div>
          <JoinPanel />
        </section>

        {live === undefined ? <div className="hm-wrap"><Skeleton /></div> : live.length > 0 && (
          <section className="hm-wrap hm-block" aria-labelledby="hm-open">
            <div className="section-head"><div><h2 id="hm-open">Open campaigns</h2><p>Pay, work and deadline on every card. Nothing hidden behind a DM.</p></div><Link href="/discover">See all</Link></div>
            <div className="camp-grid">{live.slice(0, 6).map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
          </section>
        )}

        <section className="hm-wrap hm-block" aria-labelledby="hm-circles">
          <div className="section-head"><div><h2 id="hm-circles">Circles</h2><p>City and genre communities. Browse freely, take part once you are verified.</p></div><Link href="/circles">Browse circles</Link></div>
          <div className="hm-circles">
            {cities.map((c, i) => (
              <Link key={c} href="/circles" className={i === 0 ? "hm-city first" : "hm-city"}>
                <b>{c}</b><span>{i === 0 ? "Launch city" : "City circle"}</span>
              </Link>
            ))}
          </div>
          <div className="chips" aria-label="Genres">{genres.map((g) => <Link key={g} className="chip" href="/circles">{g}</Link>)}</div>
        </section>

        <section className="hm-wrap hm-block" aria-labelledby="hm-biz">
          <div className="block-plum hm-biz">
            <div>
              <h2 id="hm-biz" className="hm-biz-t">Run campaigns with local creators</h2>
              <p>Post a brief with the pay up front, choose from real applicants and track every post to payment. Our team checks every business first.</p>
            </div>
            <div className="hm-biz-a">
              <Link className="btn btn-light btn-lg" href={hrefFor(roles[1])}>I'm a brand</Link>
              <Link className="btn btn-on-plum btn-lg" href={hrefFor(roles[2])}>I'm an agency</Link>
            </div>
          </div>
        </section>

        <section className="hm-wrap hm-block" id="fees" aria-labelledby="hm-faq">
          <div className="section-head"><h2 id="hm-faq">Straight answers</h2></div>
          <div className="hm-faq">
            {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
      </div>
    </Shell>
  );
}
