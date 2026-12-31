"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CaretRight, Check, EnvelopeSimple, ShieldCheck, Skeleton } from "@fusio/ui";
import { apiAll, toCard, type ApiCampaign } from "../../lib/api";
import { supabase } from "../../lib/auth";
import { CampaignCard } from "../campaigns/card";
import { Shell } from "../shell/shell";
import "./public.css";

// Without Supabase (local testing) there is nothing to sign in to, so each role
// goes straight to its screen. PR is an extra hat on a creator account, never a
// separate login: signed-out PRs start as creators, then request PR access.
const roles = [
  { as: "creator", anchor: "creators", tab: "Creator", name: "I'm a creator", text: "See paid deals near you. No follower minimum.", cta: "Join as a creator", local: "/home", second: ["/discover", "Browse campaigns"] },
  { as: "brand", anchor: "brands", tab: "Brand", name: "I'm a brand", text: "Hire local creators for your business, with pay and deadline written into the brief.", cta: "Join as a brand", local: "/agency/new", second: ["/brand", "For brands"] },
  { as: "agency", anchor: "agencies", tab: "Agency", name: "I'm an agency", text: "Run campaigns for many brands from one pipeline, shortlist to deliverable.", cta: "Join as an agency", local: "/agency/new", second: ["/discover", "See live briefs"] },
  { as: "creator", anchor: "pr", tab: "PR", name: "I do PR", text: "Build consent-based creator shortlists inside Circles. PR is an extra hat on a creator account, approved by Fusio.", cta: "Start as a creator", local: "/pr-mode/request", second: ["/circles", "Explore Circles"] },
] as const;

const trust = [
  ["Verified profiles", "Businesses are checked before their campaigns publish."],
  ["Pay upfront, in writing", "Deliverables, deadline and pay sit on every brief, before you apply."],
  ["Consent-first contact", "Contact details unlock only after approval, never on a public profile."],
  ["No fake proof", "Stats and quotes appear here only when they are real and sourced."],
] as const;

// Dummy briefs show the shape of a Fusio campaign until real ones are live.
// They are labelled dummy everywhere and carry no invented pay, dates or spots.
const dummyDeals = [
  { category: "Food", title: "Cafe launch reel — dummy", meta: "Food · Coimbatore", work: "1 Reel + 2 Stories" },
  { category: "Beauty", title: "Beauty try-on — dummy", meta: "Beauty · Chennai", work: "1 Reel" },
  { category: "Fashion", title: "Store opening — dummy", meta: "Fashion · Salem", work: "1 Reel + 1 Story" },
  { category: "Travel", title: "Weekend stay review — dummy", meta: "Travel · Erode", work: "1 Reel + 1 Post" },
  { category: "Fitness", title: "Gym trial series — dummy", meta: "Fitness · Tirupur", work: "2 Reels" },
  { category: "Lifestyle", title: "Festival campaign — dummy", meta: "Lifestyle · Multi-city", work: "1 Reel + 2 Stories" },
] as const;

const steps = [
  ["Brand or agency posts a brief", "Deliverables, pay, deadline and city are mandatory fields, so nothing is left to a DM."],
  ["Creators apply in one tap", "Your connected profile snapshot travels with the application. No screenshots, no follower minimum."],
  ["Shortlist with consent", "Contact details unlock only for approved creators, and PR shortlists share only what each creator approved."],
  ["Deliver, approve, get paid directly", "Whose-turn status stays visible at every step. Fusio charges no platform fee today and does not hold money, so payment goes straight from brand to creator."],
] as const;

const guides = [
  ["Creators", "How to price your first paid reel", "Rate-card basics without underpricing yourself. Ask creators who have done it, in Circles."],
  ["Brands", "Writing a brief creators actually answer", "Pay, deliverables, deadline: the three fields that matter, discussed in Circles."],
  ["Agencies & PR", "Shortlists without spreadsheet chaos", "Consent, clean exports and provable commission, with the people doing it in Circles."],
] as const;

const faq = [
  ["Who can join Fusio?", "Creators, brands, agencies and PR. The talent side is Creator-only at launch, with no editor, model or freelancer roles until they are real. PR is an extra hat on an approved creator account, not a separate login."],
  ["Does Fusio take a platform fee?", "No platform fee today. Fusio does not hold or move money and does not guarantee payment, so agree the terms in the brief before you start work."],
  ["When are my contact details shared?", "Only after you approve a shortlist or application. Never on a public profile, and never in a bulk export without your consent."],
  ["Can I browse before signing up?", "Yes. Campaigns and Circles are visible signed-out. Applying asks you to sign in with your role already chosen, so nobody lands in the wrong dashboard."],
] as const;

/** The first screen for a new visitor. Signed-in people are sent straight on. */
export function PublicHome() {
  const [ready, setReady] = useState(!supabase);
  const [live, setLive] = useState<ApiCampaign[]>();
  const [role, setRole] = useState(0);
  const [category, setCategory] = useState("All");
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data }) => {
      if (data.session && !location.hash) location.replace("/welcome");
      else setReady(true);
    }, () => setReady(true));
    // A failed request only hides the live sections; dummy briefs stay labelled.
    apiAll<ApiCampaign>("creator", "/campaigns").then((r) => setLive(r.items), () => setLive([]));
  }, []);
  if (!ready) return <Shell footer={null}><div className="pb" aria-busy="true"><Skeleton /></div></Shell>;
  const hrefFor = (r: (typeof roles)[number]) => supabase ? `/signup?as=${r.as}` : r.local;
  const picked = roles[role]!;
  const hasLive = (live?.length ?? 0) > 0;
  // Category tabs only ever offer categories with something behind them.
  const categories = ["All", ...new Set(hasLive ? live!.map((c) => toCard(c).category) : dummyDeals.map((d) => d.category))];
  const shownCategory = categories.includes(category) ? category : "All";
  const shownLive = hasLive ? live!.filter((c) => shownCategory === "All" || toCard(c).category === shownCategory).slice(0, 6) : [];
  const shownDummy = dummyDeals.filter((d) => shownCategory === "All" || d.category === shownCategory);
  return (
    <Shell footer={(
      <footer className="pb-foot hp-foot">
        <div className="hp-foot-brand"><b>fusio</b><span>Quick connections. Real collaborations.</span></div>
        <nav aria-label="Marketplace"><b>Marketplace</b><Link href="/discover">Discover</Link><Link href="/circles">Circles</Link><Link href="/#creators">For creators</Link></nav>
        <nav aria-label="For business"><b>For business</b><Link href="/brand">For brands</Link><Link href="/#agencies">For agencies</Link><Link href="/#pr">For PR</Link></nav>
        <nav aria-label="Company"><b>Company</b><Link href="/#pricing">Fees</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><a href="mailto:joinfusio@gmail.com">Contact</a></nav>
      </footer>
    )}>
    <div className="pb hp">
      {roles.map((r) => <span key={r.anchor} id={r.anchor} className="hp-anchor" aria-hidden />)}
      <section className="hp-hero">
        <div className="hp-hero-copy">
          <p className="hp-eyebrow">Creator · Brand · Agency · PR marketplace</p>
          <h1>Same city.<br />Real pay.<br /><b>Zero DM chase.</b></h1>
          <p className="hp-lede">Fusio connects creators, brands, agencies and PR in one calm marketplace: clear brief, clear pay, clear deadline, before anyone says yes.</p>
          <div className="hp-tabs" role="tablist" aria-label="Join Fusio as">
            {roles.map((r, i) => (
              <button key={r.tab} type="button" role="tab" aria-selected={role === i} className={role === i ? "on" : undefined} onClick={() => setRole(i)}>{r.tab}</button>
            ))}
          </div>
          <div className="hp-role" role="tabpanel" aria-label={picked.name}>
            <h2>{picked.name}</h2>
            <p>{picked.text}</p>
            <div className="hp-actions">
              <Link className="btn btn-primary" href={hrefFor(picked)}>{picked.cta}<CaretRight size={18} aria-hidden /></Link>
              <Link className="pb-quiet" href={picked.second[0]}>{picked.second[1]}</Link>
            </div>
            <p className="hp-micro">Browse before signup · Creator role only at launch · Tamil + English</p>
            <p className="hp-login">Already have an account? <Link href="/login">Log in</Link></p>
          </div>
        </div>
        <div className="hp-preview" aria-label="What a Fusio brief looks like">
          <article className="hp-deal hp-deal-main">
            <div className="hp-deal-head"><span className="hp-av" aria-hidden>D</span>
              <div><h2>Cafe launch reel — dummy</h2><p>Food · Coimbatore · 1 Reel + 2 Stories</p></div>
              <span className="hp-dummy">Dummy</span>
            </div>
            <div className="hp-tiles">
              <div><b>₹3,000–₹6,000</b><span>Dummy pay</span></div>
              <div><b>18 Jan</b><span>Dummy date</span></div>
              <div><b>3 spots</b><span>Dummy spots</span></div>
            </div>
            <p className="hp-deal-note"><ShieldCheck size={16} aria-hidden /> Verified brand profile, checked before publishing</p>
          </article>
          <article className="hp-deal">
            <div className="hp-deal-head"><span className="hp-av hp-av-blush" aria-hidden>D</span>
              <div><h2>Dummy Creator</h2><p>Coimbatore · Tamil + English · Food</p></div>
              <span className="hp-dummy">Dummy</span>
            </div>
            <p className="hp-deal-note">Audience numbers appear only after the creator connects their socials. Never typed-in vanity numbers.</p>
          </article>
        </div>
      </section>

      <section className="hp-trust" aria-label="Why Fusio">
        {trust.map(([head, text]) => (
          <div key={head}><b><Check size={16} aria-hidden />{head}</b><span>{text}</span></div>
        ))}
      </section>

      <section className="hp-block" aria-labelledby="hp-deals">
        <p className="hp-eyebrow">Discover by category</p>
        <div className="pb-title"><h2 id="hp-deals">{hasLive ? <>Open <b>now</b></> : <>What a Fusio <b>brief looks like</b></>}</h2><Link className="pb-quiet" href="/discover">View all</Link></div>
        <p className="hp-intro">{hasLive
          ? "Live campaigns from the marketplace, filtered by category. Pay and deadline are on every card."
          : "These briefs are dummy examples, labelled as such, until real campaigns are live. Real briefs carry real pay, dates and spots."}</p>
        <div className="hp-chips" role="group" aria-label="Filter by category">
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={shownCategory === c} className={shownCategory === c ? "on" : undefined} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
        {hasLive ? (
          <div className="pb-grid pb-swipe">{shownLive.map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
        ) : (
          <div className="hp-grid">{shownDummy.map((d) => (
            <article key={d.title} className="hp-deal">
              <div className="hp-deal-head"><span className="hp-av" aria-hidden>D</span>
                <div><h3>{d.title}</h3><p>{d.meta} · {d.work}</p></div>
                <span className="hp-dummy">Dummy</span>
              </div>
              <div className="hp-tiles">
                <div><b>Shown upfront</b><span>Dummy pay</span></div>
                <div><b>Clear date</b><span>Dummy deadline</span></div>
                <div><b>Open spots</b><span>Dummy spots</span></div>
              </div>
              <Link className="btn btn-outline" href="/discover">Browse live campaigns</Link>
            </article>
          ))}</div>
        )}
      </section>

      <section className="hp-block hp-alt" aria-labelledby="hp-process">
        <p className="hp-eyebrow">The process</p>
        <h2 id="hp-process">From brief to paid, without the DM chase</h2>
        <ol className="hp-steps">
          {steps.map(([head, text], i) => (
            <li key={head}><i aria-hidden>{i + 1}</i><div><b>{head}</b><span>{text}</span></div></li>
          ))}
        </ol>
      </section>

      <section className="hp-block" aria-labelledby="hp-cities">
        <p className="hp-eyebrow">Made for your city</p>
        <h2 id="hp-cities">Creators and brands, city by city</h2>
        <div className="hp-seo">
          <p><b>For creators:</b> paid local campaigns with the pay and deadline written before you apply. No &ldquo;DM for details&rdquo;, and no unpaid &ldquo;exposure&rdquo; briefs dressed up as opportunities. Connect your socials once; every application carries your real profile.</p>
          <p><b>For brands and local businesses:</b> post one clear brief and receive applications from verified creators in your city, with audience data from their connected accounts, not screenshots.</p>
          <p><b>For agencies:</b> run seasonal campaigns for many brands from one dashboard, with applicant pipelines, shortlists and deliverable tracking per campaign.</p>
          <p><b>For PR:</b> build consent-based creator shortlists inside Circles, share a clean sheet with the agency, and keep commission provable per campaign.</p>
        </div>
        <p className="hp-intro">Creator onboarding starts in Coimbatore, Tirupur, Salem, Erode and Chennai, then widens.</p>
      </section>

      <section className="hp-block hp-alt" aria-labelledby="hp-faces">
        <p className="hp-eyebrow">Faces of Fusio</p>
        <h2 id="hp-faces">Real creators, shown with consent</h2>
        <p className="hp-intro">No stock faces and no invented names. These initials placeholders become real creators, with written consent, after soft launch.</p>
        <div className="hp-faces">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="hp-face"><span aria-hidden>?</span><b>Creator, with consent</b><small>Your niche · your city</small></div>
          ))}
        </div>
      </section>

      <section className="hp-block" aria-labelledby="hp-guides">
        <p className="hp-eyebrow">Guides and Circles</p>
        <h2 id="hp-guides">Learn the money side, not just the content side</h2>
        <div className="hp-grid">
          {guides.map(([tag, head, text]) => (
            <article key={head} className="hp-guide">
              <span className="hp-tag">{tag}</span>
              <h3>{head}</h3>
              <p>{text}</p>
              <Link className="pb-quiet" href="/circles">Ask in Circles<CaretRight size={16} aria-hidden /></Link>
            </article>
          ))}
        </div>
        <div className="hp-subscribe">
          <div>
            <h3>Want new campaigns by email?</h3>
            <p>There is no mailing-list form yet, so we will not pretend otherwise. Email us and a person will add you when campaign updates start.</p>
          </div>
          <a className="btn btn-primary" href="mailto:joinfusio@gmail.com?subject=Subscribe%20me%20to%20Fusio%20campaign%20updates"><EnvelopeSimple size={18} aria-hidden />Email us to subscribe</a>
        </div>
      </section>

      <section className="hp-final">
        <h2>Your next collaboration is already in your city.</h2>
        <p>Join as a creator, brand, agency or PR. Your role is chosen before sign-in, so nobody lands in the wrong dashboard.</p>
        <div className="hp-actions">
          <Link className="btn hp-final-btn" href={hrefFor(picked)}>{picked.cta}</Link>
          <Link className="btn hp-final-ghost" href="/discover">Browse campaigns first</Link>
        </div>
      </section>

      <section className="hp-block" aria-labelledby="hp-faq">
        <p className="hp-eyebrow">FAQ</p>
        <h2 id="hp-faq">Straight answers</h2>
        <div className="pb-faq">
          {faq.map(([q, a], i) => (
            <details key={q} id={i === 1 ? "pricing" : undefined} open={i === 0}>
              <summary>{q}</summary><p>{a}</p>
            </details>
          ))}
        </div>
        <p className="hp-intro">Still deciding? <Link href="/circles">Look around Circles</Link>, <Link href="/brand">see the brand side</Link>, or <a href="mailto:joinfusio@gmail.com">write to us</a>.</p>
      </section>
    </div>
    </Shell>
  );
}
