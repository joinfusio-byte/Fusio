import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Fusio for brands and local businesses", description: "Run paid or barter creator campaigns for your business in Coimbatore." };

export default function Brand() {
  return (<>
    <h1>Creator campaigns for brands and local businesses</h1>
    <p>Publish what you offer, choose creators and approve their work.</p>
    <section className="card col"><h2>How it works</h2><ol><li>Register your business.</li><li>Publish a campaign once Fusio has verified you.</li><li>Choose creators, approve their work and pay them directly.</li></ol></section>
    <p className="muted">Fusio charges no platform fee today and does not hold money or guarantee payment.</p>
    <Link className="btn btn-primary" href="/login?as=brand">Continue as a brand</Link>
    <Link className="btn btn-soft" href="/home">Browse campaigns</Link>
  </>);
}
