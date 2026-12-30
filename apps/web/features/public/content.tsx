import Link from "next/link";

// Each line must match what the product does today. Fusio takes no payment and holds no money.
const steps = [
  ["Publish", "Agencies and brands publish a campaign with pay, deliverables and a deadline."],
  ["Apply and select", "Creators apply, and the business selects who it wants."],
  ["Deliver and pay", "Creators submit their work for approval. Payment is made directly between the two."],
] as const;

export function HowItWorks() {
  return (
    <section id="how" className="pb-section">
      <h2>How it <b>works</b></h2>
      <ol className="pb-grid pb-steps">{steps.map(([head, text], i) => <li key={head} className="pb-card"><i aria-hidden>{i + 1}</i><h3>{head}</h3><p>{text}</p></li>)}</ol>
    </section>
  );
}

export function Fees() {
  return (
    <section id="pricing" className="pb-card pb-soft"><h2>Fees and payment safety</h2><p>Fusio charges no platform fee today. It does not hold or move money and does not guarantee payment. Agree the terms before you start work.</p></section>
  );
}

export function SiteLinks() {
  return (<>
    <Link href="/#how">How it works</Link><Link href="/#creators">For creators</Link><Link href="/#agencies">For agencies</Link><Link href="/brand">For brands</Link>
    <Link href="/#pricing">Fees</Link><a href="mailto:joinfusio@gmail.com">Contact</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
  </>);
}
