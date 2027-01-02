"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Briefcase, Buildings, CheckCircle, Skeleton, UserRound } from "@fusio/ui";
import { apiAll, toCard, type ApiCampaign } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { CampaignCard } from "../campaigns/card";
import { GoogleSignIn, emailOpen } from "../../app/(app)/google";
import { useRole } from "../../app/(app)/role-switch";
import { Shell } from "../shell/shell";
import "./home.css";

const cities = ["Coimbatore", "Tirupur", "Salem", "Erode", "Chennai"] as const;

// Without Supabase (local testing) each role goes straight to its screen.
const roles = [
  { as: "creator", local: "/home", label: "I'm a creator", hint: "Find paid campaigns in your city", icon: UserRound, tone: "" },
  { as: "brand", local: "/agency/new?as=brand", label: "I'm a brand", hint: "Hire local creators directly", icon: Buildings, tone: "tile-blush" },
  { as: "agency", local: "/agency", label: "I'm an agency", hint: "Run campaigns for many brands", icon: Briefcase, tone: "tile-ground" },
] as const;
const hrefFor = (r: (typeof roles)[number]) => (supabase ? `/signup?as=${r.as}` : r.local);

const faq = [
  ["Does Fusio take a fee?", "No platform fee today. Fusio does not hold or move money. Brands pay creators directly by UPI or bank, and the app records each step."],
  ["When is my phone number shared?", "Only after you are selected for a campaign, and only with the team running it. Never on a public profile."],
  ["Who checks brands and agencies?", "Our team checks business proof before any brand or agency can post a campaign or contact creators."],
] as const;

/** Pick who you are and sign in right here. With email sign-up on (or no Google), each choice opens its page instead. */
function JoinPanel() {
  const [role, setRole] = useRole();
  const here = !!supabase && !emailOpen;
  return (
    <aside className="hm-join" id="join" aria-labelledby="hm-join-title">
      <h2 id="hm-join-title">Join or log in</h2>
      <ul className={here ? "hm-roles hm-pick" : "hm-roles"}>
        {roles.map((r) => {
          const inner = <>
            <span className={`tile ${r.tone}`} aria-hidden><r.icon size={22} /></span>
            <span className="hm-role-t"><b>{r.label}</b><span>{r.hint}</span></span>
            {!here ? <ArrowRight size={20} aria-hidden /> : role === r.as ? <CheckCircle size={20} weight="fill" aria-hidden /> : null}
          </>;
          return (
            <li key={r.as}>
              {here
                ? <button type="button" className="hm-role" aria-pressed={role === r.as} onClick={() => setRole(r.as)}>{inner}</button>
                : <Link className="hm-role" href={hrefFor(r)}>{inner}</Link>}
            </li>
          );
        })}
      </ul>
      {here && (role
        ? <>
            <div className="hm-google"><GoogleSignIn consent={false} /></div>
            <p className="hm-terms">By continuing, you confirm that you are 18 or over and agree to our <Link className="link" href="/terms">Terms</Link> and <Link className="link" href="/privacy">Privacy Policy</Link>.</p>
          </>
        : <p className="hm-terms">Choose one to continue with Google.</p>)}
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
          <div className="hm-copy">
            <h1 id="hm-title" className="display">Quick connections. <b>Real collaborations.</b></h1>
            <p className="hm-sub">Paid campaigns from checked businesses in Coimbatore.</p>
            <div className="hm-actions">
              <Link className="btn btn-primary btn-lg" href="/discover">Browse campaigns</Link>
            </div>
          </div>
          <JoinPanel />
        </section>

        {live === undefined ? <div className="hm-wrap"><Skeleton /></div> : live.length > 0 && (
          <section className="hm-wrap hm-block" aria-labelledby="hm-open">
            <div className="section-head"><h2 id="hm-open">Open campaigns</h2><Link href="/discover">See all</Link></div>
            <div className="camp-grid">{live.slice(0, 3).map((c) => <CampaignCard key={c.id} c={toCard(c)} compact heading="h3" />)}</div>
          </section>
        )}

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
