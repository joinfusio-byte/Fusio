import Link from "next/link";

export function Fees() {
  return (
    <section id="pricing" className="pb-card pb-soft"><h2>Fees and payment safety</h2><p>Fusio charges no platform fee today. It does not hold or move money and does not guarantee payment. Agree the terms before you start work.</p></section>
  );
}

export function SiteLinks() {
  return (<>
    <Link href="/#creators">For creators</Link><Link href="/#agencies">For agencies</Link><Link href="/brand">For brands</Link>
    <Link href="/#pricing">Fees</Link><a href="mailto:joinfusio@gmail.com">Contact</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
  </>);
}
