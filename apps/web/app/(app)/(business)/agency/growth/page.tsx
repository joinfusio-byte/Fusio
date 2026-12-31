"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import "../../../../../features/business/business.css";

type Growth = { investmentPaise: number; campaigns: number; posts: number; creators: number; costPerPostPaise: number | null; views: number | null; costPerViewPaise: number | null; viewsNote: string; definitions: string };
const load = async () => {
  const me = await api<{ agencies: { agencyId: string; kind?: string; name: string }[] }>("agency", "/me");
  const brand = me.agencies.find((a) => a.kind === "brand");
  if (!brand) return { brand: null, growth: null as Growth | null, agency: me.agencies.some((a) => a.kind === "agency") };
  return { brand, growth: await api<Growth>("agency", `/brand/growth?brandId=${brand.agencyId}`), agency: me.agencies.some((a) => a.kind === "agency") };
};

export default function GrowthPage() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  if (!data.brand || !data.growth) return (<div className="bz"><h1>Growth</h1><EmptyState title="Growth is for brands"><p>{data.agency ? "Your agency account sees invoices, profit and money due on the Finance page." : "Register a brand to see investment and posts here."}</p>{data.agency ? <Link className="btn btn-primary" href="/agency/finance">Open Finance</Link> : <Link className="btn btn-primary" href="/agency/new?as=brand">Register your brand</Link>}</EmptyState></div>);
  const g = data.growth;
  // Zero / unknown tiles hide; only real, sourced numbers show.
  const cards: [string, string, string][] = [
    ...(g.investmentPaise ? [["Investment", inr(g.investmentPaise), "Agency invoices including GST, plus creators you paid directly"] as [string, string, string]] : []),
    ...(g.campaigns ? [["Campaigns", String(g.campaigns), "Campaigns owned by your brand"] as [string, string, string]] : []),
    ...(g.posts ? [["Posts", String(g.posts), "Work marked Posted, Verified or Paid"] as [string, string, string]] : []),
    ...(g.creators ? [["Creators", String(g.creators), "People Selected or further"] as [string, string, string]] : []),
    ...(g.costPerPostPaise != null ? [["Cost per post", inr(g.costPerPostPaise), "Investment divided by posts"] as [string, string, string]] : []),
    ...(g.views ? [["Views", g.views.toLocaleString("en-IN"), g.viewsNote] as [string, string, string]] : []),
  ];
  return (<div className="bz">
    <h1>Growth</h1>
    <p className="muted">Brand results for {data.brand.name}. Honest numbers from your own records — no estimated reach.</p>
    {cards.length > 0 && <div className="bz-grid">{cards.map(([label, value, hint]) => (
      <article key={label} className="bz-card"><span className="bz-pill">{label}</span><h2>{value}</h2><p className="muted small">{hint}</p></article>
    ))}</div>}
    {!g.campaigns && <EmptyState title="No campaigns yet"><p>Post a campaign, or assign one to an agency, and your numbers start here.</p><Link className="btn btn-primary" href="/agency/new">Create campaign</Link></EmptyState>}
    <p className="muted small">{g.definitions}</p>
  </div>);
}
