"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CurrencyInr, Heart, MapPin, ShieldCheck, Skeleton, Star, Storefront, VideoCamera } from "@fusio/ui";
import { apiAll, toCard, type ApiCampaign } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { CampaignCard } from "../campaigns/card";
import { Shell } from "../shell/shell";
import "./public.css";
import "./home.css";

// Real content only. A section stays hidden until its entry here is filled in.
const heroImage = ""; // a file in apps/web/public, e.g. "/hero.jpg"
const reviews: { name: string; role: string; text: string }[] = [];
const founder = { name: "", note: "", photo: "" };

const trust = [
  [CurrencyInr, "Pay shown upfront", "Deliverables and deadline are in the brief too."],
  [Star, "No platform fee today", "Payment goes straight from brand to creator."],
  [ShieldCheck, "Contacts stay private", "Shared only with your consent."],
] as const;

// Without Supabase (local testing) each role goes straight to its screen.
const roles = [
  { key: "creators", tab: "Creator", as: "creator", local: "/home", cta: "Join as a creator", steps: [["Find a campaign", "Pay and deadline are on every brief."], ["Apply in one tap", "Your profile travels with the application."], ["Deliver and get paid", "The brand pays you directly."]] },
  { key: "brands", tab: "Brand", as: "brand", local: "/agency/new?as=brand", cta: "Join as a brand", steps: [["Post a brief", "Set the work, pay, deadline and city."], ["Choose creators", "Review applicants and select."], ["Approve and pay", "Check the content, then pay directly."]] },
  { key: "agencies", tab: "Agency", as: "agency", local: "/agency/new", cta: "Join as an agency", steps: [["Add your brands", "Keep every client in one place."], ["Run campaigns", "Shortlist and select creators."], ["Track delivery", "Review content and record payments."]] },
  { key: "pr", tab: "PR", as: "creator", local: "/pr-mode/request", cta: "Start as a creator", steps: [["Request the PR role", "An extra role on your creator account, approved by Fusio."], ["Build shortlists", "Creators approve what you share."], ["Earn commission", "Terms are recorded on each shortlist."]] },
] as const;

const faq = [
  ["Who can join Fusio?", "Creators, brands, agencies and PR. The talent side is Creator-only at launch, with no editor, model or freelancer roles until they are real. PR is an extra hat on an approved creator account, not a separate login."],
  ["Does Fusio take a platform fee?", "No platform fee today. Fusio does not hold or move money and does not guarantee payment, so agree the terms in the brief before you start work."],
  ["When are my contact details shared?", "Only after you approve a shortlist or application. Never on a public profile, and never in a bulk export without your consent."],
  ["Can I browse before signing up?", "On a computer, yes. On a phone, create a free account or log in first."],
] as const;

/** The first screen for a new visitor. Signed-in people are sent straight on. */
export function PublicHome() {
  const [ready, setReady] = useState(!supabase);
  const [live, setLive] = useState<ApiCampaign[]>([]);
  const [role, setRole] = useState<(typeof roles)[number]["key"]>("creators");
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => {
      if (data.session && !location.hash) location.replace("/welcome");
      else setReady(true);
    }, () => setReady(true));
    apiAll<ApiCampaign>("creator", "/campaigns").then((r) => setLive(r.items), () => {});
  }, []);
  // Header and footer links such as /#agencies open that role's steps.
  useEffect(() => {
    if (!ready) return;
    const pick = () => {
      const found = roles.find((r) => `#${r.key}` === location.hash);
      if (!found) return;
      setRole(found.key);
      document.getElementById("how")?.scrollIntoView();
    };
    pick();
    addEventListener("hashchange", pick);
    return () => removeEventListener("hashchange", pick);
  }, [ready]);
  if (!ready) return <Shell footer={null}><div className="pb" aria-busy="true"><Skeleton /></div></Shell>;
  const picked = roles.find((r) => r.key === role)!;
  const hrefFor = (r: (typeof roles)[number]) => supabase ? `/signup?as=${r.as}` : r.local;
  return (
    <Shell footer={(
      <footer className="pb-foot hp-foot">
        <div className="hp-foot-brand"><b>fusio</b><span>Quick connections. Real collaborations.</span></div>
        <nav aria-label="Marketplace"><b>Marketplace</b><Link href="/discover">Discover</Link><Link href="/circles">Circles</Link><Link href="/#creators">For creators</Link></nav>
        <nav aria-label="For business"><b>For business</b><Link href="/brand">For brands</Link><Link href="/#agencies">For agencies</Link><Link href="/#pr">For PR</Link></nav>
        <nav aria-label="Company"><b>Company</b><Link href="/#pricing">Fees</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><a href="mailto:joinfusio@gmail.com">Contact</a></nav>
      </footer>
    )}>
    <div className="pb lp">
      <section className="lp-hero" aria-labelledby="lp-title">
        <div className="lp-copy">
          <h1 id="lp-title">Quick connections.<br /><b>Real collaborations.</b></h1>
          <p>Same city. Real pay. Zero DM chase.</p>
          <div className="lp-actions">
            <Link className="btn btn-primary" href={hrefFor(roles[0])}>Join as a creator</Link>
            <Link className="btn btn-outline" href={hrefFor(roles[1])}>Post a campaign</Link>
          </div>
          <p className="lp-login">Already have an account? <Link href="/login">Log in</Link></p>
          <p className="lp-about">Fusio connects local creators with brands and agencies. <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link></p>
        </div>
        {heroImage ? <img className="lp-photo" src={heroImage} alt="" /> : (
          <div className="pb3-map lp-map" aria-hidden>
            <span className="pb3-road pb3-road-a" /><span className="pb3-road pb3-road-b" />
            <span className="pb3-pin pb3-pin-a"><i><Storefront size={13} /></i>Cafe</span>
            <span className="pb3-pin pb3-pin-b"><i><Star size={13} /></i>Salon</span>
            <span className="pb3-pin pb3-pin-c"><i><VideoCamera size={13} /></i>Boutique</span>
            <span className="pb3-pin pb3-pin-d"><i><Heart size={13} /></i>Gym</span>
            <span className="pb3-you"><MapPin size={24} /></span>
          </div>
        )}
      </section>

      <section className="lp-trust" aria-label="Why Fusio">
        {trust.map(([Icon, head, text]) => (
          <div key={head}><i aria-hidden><Icon size={22} /></i><b>{head}</b><span>{text}</span></div>
        ))}
      </section>

      {live.length > 0 && <section className="lp-block" aria-labelledby="lp-open">
        <div className="lp-title"><h2 id="lp-open">Open campaigns</h2><Link href="/discover">View all</Link></div>
        <div className="lp-grid">{live.slice(0, 6).map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
      </section>}

      <section className="lp-block" id="how" aria-labelledby="lp-how">
        <h2 id="lp-how">How it works</h2>
        <div className="lp-tabs" role="group" aria-label="Choose your role">
          {roles.map((r) => <button key={r.key} type="button" aria-pressed={role === r.key} onClick={() => setRole(r.key)}>{r.tab}</button>)}
        </div>
        <ol className="lp-steps">
          {picked.steps.map(([head, text], i) => <li key={head}><i aria-hidden>{i + 1}</i><b>{head}</b><span>{text}</span></li>)}
        </ol>
        <Link className="btn btn-outline lp-start" href={hrefFor(picked)}>{picked.cta}</Link>
      </section>

      {reviews.length > 0 && <section className="lp-block" aria-labelledby="lp-reviews">
        <h2 id="lp-reviews">What people say</h2>
        <div className="lp-grid">{reviews.map((r) => (
          <figure key={r.name} className="lp-quote"><blockquote>{r.text}</blockquote><figcaption><b>{r.name}</b> · {r.role}</figcaption></figure>
        ))}</div>
      </section>}

      {founder.note && <section className="lp-block lp-founder" aria-labelledby="lp-founder">
        {founder.photo && <img src={founder.photo} alt={founder.name} loading="lazy" />}
        <div><h2 id="lp-founder">{founder.name}</h2><p>{founder.note}</p></div>
      </section>}

      <section className="lp-block" aria-labelledby="lp-faq">
        <h2 id="lp-faq">Straight answers</h2>
        <div className="lp-faq">
          {faq.map(([q, a], i) => (
            <details key={q} id={i === 1 ? "pricing" : undefined}>
              <summary>{q}</summary><p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-final" aria-labelledby="lp-final">
        <h2 id="lp-final">Your next collaboration is already in your city.</h2>
        <Link className="btn" href={hrefFor(roles[0])}>Join Fusio</Link>
      </section>
    </div>
    </Shell>
  );
}
