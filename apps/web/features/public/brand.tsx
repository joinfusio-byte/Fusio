import Link from "next/link";
import { DummyBadge } from "@fusio/ui";
import "./public.css";

const trust = [
  ["No platform fee today", "Posting and choosing creators is free right now."],
  ["Pay creators directly", "Fusio does not hold money or guarantee payment."],
  ["Verified before publishing", "Fusio checks every business before its campaigns go live."],
] as const;
const faq = [
  ["Who can post a campaign?", "Brands, local businesses and agencies. You can save drafts right after registering."],
  ["When can I publish?", "After Fusio verifies your business. You can prepare drafts while you wait."],
  ["How do I pay creators?", "Directly, for example by UPI or bank transfer, after you approve their work. Fusio does not hold money and charges no platform fee today."],
  ["Can I change a published campaign?", "No. A published campaign cannot be edited. You can pause, resume or close it, so check your draft before publishing."],
] as const;

export function BrandPage() {
  return (
    <div className="page pl">
      <section className="block-plum">
        <h1>Creator campaigns for your business.</h1>
        <p>Post what you need, choose from the creators who apply, and pay them directly.</p>
        <div className="row pl-wrap">
          <Link className="btn btn-light btn-lg" href="/signup?as=brand">Continue as a brand</Link>
          <Link className="btn btn-on-plum btn-lg" href="/discover">Browse campaigns</Link>
        </div>
      </section>
      <section className="section" aria-label="Dummy brand dashboard preview">
        <h2>Campaign pipeline <DummyBadge /></h2>
        <div className="list">{[["Cafe launch reel","12 applicants","Shortlist"],["Salon glow day","Draft approved","Review"],["Weekend stay","Posted","Verify"]].map(([t,s,a]) => (
          <div key={t} className="list-row"><span className="list-main"><b>{t}</b><small>{s}</small></span><span className="list-end">{a}</span></div>
        ))}</div>
      </section>
      <div className="list">{trust.map(([head, text]) => <div key={head} className="list-row"><span className="list-main"><b>{head}</b><small>{text}</small></span></div>)}</div>
      <section className="section">
        <h2>Common questions</h2>
        {faq.map(([q, a]) => <details key={q} name="brand-faq" className="card"><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </div>
  );
}
