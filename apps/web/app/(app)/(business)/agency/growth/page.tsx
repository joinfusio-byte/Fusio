"use client";
import { ButtonLink, EmptyState, PageHeader, Stat } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../lib/api";
import { BizPending } from "../../../../../features/business/ui";

type Growth = { investmentPaise: number; campaigns: number; posts: number; creators: number; costPerPostPaise: number | null; views: number | null; costPerViewPaise: number | null; viewsNote: string; definitions: string };
const load = async () => {
  const me = await api<{ agencies: { agencyId: string; kind?: string; name: string }[] }>("agency", "/me");
  const brand = me.agencies.find((a) => a.kind === "brand");
  if (!brand) return { brand: null, growth: null as Growth | null, agency: me.agencies.some((a) => a.kind === "agency") };
  return { brand, growth: await api<Growth>("agency", `/brand/growth?brandId=${brand.agencyId}`), agency: me.agencies.some((a) => a.kind === "agency") };
};

export default function GrowthPage() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <BizPending error={error} retry={reload} title="Growth" side={false} />;
  if (!data.brand || !data.growth) return (<div className="page biz"><PageHeader title="Growth" /><EmptyState title="Growth is for brands" action={data.agency ? <ButtonLink href="/agency/finance">Open Finance</ButtonLink> : <ButtonLink href="/agency/new?as=brand">Register your brand</ButtonLink>}>{data.agency ? "Your agency account sees invoices, profit and money due on the Finance page." : "Register a brand to see investment and posts here."}</EmptyState></div>);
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
  return (<div className="page biz">
    <PageHeader title="Growth" sub={`Brand results for ${data.brand.name}. Honest numbers from your own records - no estimated reach.`} />
    {cards.length > 0 && <div className="stats">{cards.map(([label, value, hint]) => <Stat key={label} label={label} value={value} note={hint} />)}</div>}
    {!g.campaigns && <EmptyState title="No campaigns yet" action={<ButtonLink href="/agency/new">Create campaign</ButtonLink>}>Post a campaign, or assign one to an agency, and your numbers start here.</EmptyState>}
    <p className="muted small">{g.definitions}</p>
  </div>);
}
