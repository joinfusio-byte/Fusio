import Link from "next/link";

// Each line must match what the product does today. Fusio takes no payment and holds no money.
export function HowItWorks() {
  return (
    <section id="how" className="card col">
      <h2>How it works</h2>
      <ol>
        <li>Agencies and brands publish a campaign with pay, deliverables and a deadline.</li>
        <li>Creators apply, and the business selects who it wants.</li>
        <li>Creators submit their work for approval. Payment is made directly between the two.</li>
      </ol>
    </section>
  );
}

export function Fees() {
  return (
    <section id="pricing" className="card col"><h2>Fees and payment safety</h2><p>Fusio charges no platform fee today. It does not hold or move money and does not guarantee payment. Agree the terms before you start work.</p></section>
  );
}

// For a signed-out visitor on /home. The first screen at "/" has its own order.
export function Intro() {
  return (<>
    <p><b>Quick connections. Real collaborations.</b></p>
    <p className="muted">Fusio connects creators with agencies, brands and local businesses for paid and barter campaigns, starting in Coimbatore.</p>
    <HowItWorks />
    <section id="creators" className="card col"><h2>For creators</h2><p>Find campaigns near you and follow each application.</p><Link className="btn btn-soft" href="/login?as=creator">Join as a creator</Link></section>
    <section id="agencies" className="card col"><h2>For agencies</h2><p>Publish campaigns and choose creators, once verified.</p><Link className="btn btn-soft" href="/login?as=agency">Join as an agency</Link></section>
    <section id="brands" className="card col"><h2>For brands and local businesses</h2><p>Run your own campaigns with local creators.</p><Link className="btn btn-soft" href="/brand">See how it works for brands</Link></section>
    <Fees />
  </>);
}

export function SiteLinks() {
  return (<>
    <Link href="/#how">How it works</Link><Link href="/#creators">For creators</Link><Link href="/#agencies">For agencies</Link><Link href="/brand">For brands</Link>
    <Link href="/#pricing">Fees</Link><a href="mailto:joinfusio@gmail.com">Contact</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
  </>);
}
