import Link from "next/link";
import { ChevronDown } from "@fusio/ui";
import "./public.css";

const trust = [
  ["No platform fee today", "Posting and choosing creators is free right now."],
  ["Pay creators directly", "Fusio does not hold money or guarantee payment."],
  ["Verified before publishing", "Fusio checks every business before its campaigns go live."],
] as const;
const how = [
  ["Register and post", "Say what you need: deliverables, budget and dates. Save a draft any time."],
  ["Publish after verification", "Once Fusio verifies your business, publish and creators can apply."],
  ["Choose, approve and pay", "Pick creators, review their content and pay them directly."],
] as const;
const faq = [
  ["Who can post a campaign?", "Brands, local businesses and agencies. You can save drafts right after registering."],
  ["When can I publish?", "After Fusio verifies your business. You can prepare drafts while you wait."],
  ["How do I pay creators?", "Directly, for example by UPI or bank transfer, after you approve their work. Fusio does not hold money and charges no platform fee today."],
  ["Can I change a published campaign?", "No. A published campaign cannot be edited. You can pause, resume or close it, so check your draft before publishing."],
] as const;

export function BrandPage() {
  return (
    <div className="pb pb-inapp">
      <section className="pb-hero pb-one">
        <div>
          <h1>Creator campaigns <b>for your business.</b></h1>
          <p>Post what you need, choose from the creators who apply, and pay them directly.</p>
          <div className="pb-actions">
            <Link className="btn btn-primary" href="/signup?as=brand">Continue as a brand</Link>
            <Link className="pb-quiet" href="/discover">Browse campaigns</Link>
          </div>
        </div>
      </section>
      <div className="pb-grid">{trust.map(([head, text]) => <div key={head} className="pb-card"><h2>{head}</h2><p>{text}</p></div>)}</div>
      <section className="pb-section">
        <h2>How it <b>works</b></h2>
        <ol className="pb-grid pb-steps">{how.map(([head, text], i) => <li key={head} className="pb-card"><i aria-hidden>{i + 1}</i><h3>{head}</h3><p>{text}</p></li>)}</ol>
      </section>
      <section className="pb-section">
        <h2>Common <b>questions</b></h2>
        <div className="pb-faq">{faq.map(([q, a]) => <details key={q} name="brand-faq" className="pb-card"><summary>{q}<span className="pb-faq-open" aria-hidden>Show answer <ChevronDown size={18} /></span></summary><p>{a}</p></details>)}</div>
      </section>
    </div>
  );
}
