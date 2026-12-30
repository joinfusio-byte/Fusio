import type { Metadata } from "next";
import Link from "next/link";
import { P8Card } from "../p8/card";

export const metadata: Metadata = { title: "Fusio for brands and local businesses", description: "Run paid or barter creator campaigns for your business in Coimbatore." };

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
  ["Who can post a campaign?", "Brands, local businesses and agencies, starting in Coimbatore. You can save drafts right after registering."],
  ["When can I publish?", "After Fusio verifies your business. You can prepare drafts while you wait."],
  ["How do I pay creators?", "Directly, for example by UPI or bank transfer, after you approve their work. Fusio does not hold money and charges no platform fee today."],
  ["Can I change a published campaign?", "No. A published campaign cannot be edited. You can pause, resume or close it, so check your draft before publishing."],
] as const;

export default function Brand() {
  return (
    <div className="p8">
      <nav className="p8-tabs" aria-label="Brand">
        <Link href="/brand" aria-current="page">Brand</Link>
        <Link href="/agency/new">Create campaign</Link>
        <Link href="/agency/new#yours">Your campaigns</Link>
      </nav>
      <div className="p8-hero">
        <div className="p8-hero-text">
          <h1>Creator campaigns for <span className="p8-hl">brands and local businesses</span></h1>
          <p>Post what you need, choose from the creators who apply, and pay them directly.</p>
          <div className="p8-actions">
            <Link className="btn btn-primary" href="/login?as=brand">Continue as a brand</Link>
            <Link className="btn btn-outline" href="/home">Browse campaigns</Link>
          </div>
        </div>
        <div>
          <p className="p8-example"><span>Example campaign</span><span>How creators see it</span></p>
          <P8Card label="Example campaign" status={{ word: "Open for applications", tone: "green" }} pill="Apply by 12 Jan"
            title="Weekend brunch reel at our café" by="Kovai Brew Café" area="RS Puram" amount="₹3,000–5,000" amountLabel="per creator"
            facts={[["What to do", "1 Reel + 2 Stories", "Visit the café"], ["By when", "Post by 20 Jan", "Visit 14 Jan"], ["Payment", "Within 7 days", "Paid by the brand"]]} />
        </div>
      </div>
      <div className="p8-strip" role="group" aria-label="Cost and trust">{trust.map(([head, text]) => <div key={head}><b>{head}</b><span>{text}</span></div>)}</div>
      <section className="p8-section">
        <h2>How it works</h2>
        <p>Register, publish after verification, then choose, approve and pay directly.</p>
        <ol className="p8-how">{how.map(([head, text], i) => <li key={head}><b aria-hidden>{i + 1}</b><h3>{head}</h3><p>{text}</p></li>)}</ol>
      </section>
      <section className="p8-section">
        <h2>Common questions</h2>
        <p>Before you post your first campaign.</p>
        <div className="p8-faq">{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
    </div>
  );
}
