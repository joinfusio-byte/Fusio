"use client";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink, ClipboardList, CurrencyInr, EmptyState, FileCheck2, ListChecks, ListGroup, ListRow, Megaphone, MessagesSquare, PageHeader, Section, Tile, UsersRound, type House } from "@fusio/ui";
import { useLoad } from "../../../../lib/api";
import { load } from "../../../../features/business/data";
import { openApplicants, PipelineCard, pipelineOrder } from "../../../../features/business/pipeline";
import { BizPending } from "../../../../features/business/ui";

/** Brand and Agency share this dashboard and pipeline. Agency adds the brand
 *  switcher and Finance; a brand sees Growth, never finance or margin.
 *  Stat tiles hide at zero: no invented or empty proof. */
export default function Dashboard() {
  const { data, error, reload } = useLoad(load);
  const [brandFilter, setBrandFilter] = useState("");
  if (!data) return <BizPending error={error} retry={reload} />;
  const { agency, campaigns: all, assignments } = data;
  if (!agency) return <div className="page"><EmptyState title="No business yet" action={<ButtonLink href="/agency/new">Set up your business</ButtonLink>} /></div>;
  const brand = agency.kind === "brand";
  const brands = [...new Set(all.map((c) => c.brandName ?? "Own campaigns"))];
  const campaigns = !brand && brandFilter ? all.filter((c) => (c.brandName ?? "Own campaigns") === brandFilter) : all;
  const total = (key: "waiting" | "toReview" | "toPay" | "filled") => campaigns.reduce((sum, c) => sum + c[key], 0);
  const pending = agency.approvalStatus !== "approved";
  const assigned = assignments.filter((a) => a.assignmentStatus === "pending").length;
  const next = assigned ? { title: "Answer brand assignments", text: `${assigned} campaign${assigned === 1 ? "" : "s"} assigned to your agency, waiting for your answer`, href: "/agency/campaigns", campaign: undefined as string | undefined }
    : total("waiting") ? { title: "Choose your creators", text: `${total("waiting")} waiting for your answer`, href: "/agency/applicants", campaign: campaigns.find((c) => c.waiting)?.id }
    : total("toReview") ? { title: "Check the content", text: `${total("toReview")} to review`, href: "/agency/deliverables", campaign: undefined }
    : total("toPay") ? { title: "Record your payments", text: `${total("toPay")} approved, not marked paid`, href: "/agency/deliverables", campaign: undefined }
    : pending ? { title: "Start a campaign draft", text: "Publishing unlocks after approval. Drafts can be saved now, with pay, work and deadline ready to go.", href: "/agency/new", campaign: undefined }
    : { title: "Post a campaign", text: brand ? "Post it yourself, or assign it to an agency." : "Set the pay, work and deadline.", href: "/agency/new", campaign: undefined };
  const stats: [string, number, string][] = ([
    ["Live campaigns", campaigns.filter((c) => c.status === "published" && !c.removed).length, "/agency/campaigns"],
    ["Applicants waiting", total("waiting"), "/agency/applicants"],
    ["Content to review", total("toReview"), "/agency/deliverables"],
    brand ? ["Creators selected", total("filled"), "/agency/growth"] : ["Approved, not marked paid", total("toPay"), "/agency/deliverables"],
  ] as [string, number, string][]).filter(([, value]) => value > 0);
  const shortcuts: [string, string, string, typeof House][] = [
    ["/agency/campaigns", "Campaigns", "Drafts, live and closed", ClipboardList],
    ["/agency/applicants", "Applicants", "Shortlist and select", ListChecks],
    ["/agency/deliverables", "Deliverables", "Review content, mark paid", FileCheck2],
    brand ? ["/agency/growth", "Growth", "Spend, posts, cost per post", Megaphone] : ["/agency/finance", "Finance", "Payments and margin", CurrencyInr],
    ...(brand ? [] : [["/agency/team", "Team", "People and clients", UsersRound] as [string, string, string, typeof House]]),
    ["/agency/community", "Circles", "Reach local creators", MessagesSquare],
  ];
  return (
    <div className="page biz">
      <PageHeader title={agency.name} sub={brand ? "Your campaigns, creators and growth." : "Campaigns for every brand you run, in one pipeline."} />
      {!brand && brands.length > 1 && (
        <label className="field biz-switch"><span className="label">Brand</span>
          <select className="input" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} aria-label="Show campaigns for">
            <option value="">All brands</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
      )}
      <section className="card card-tint biz-next" aria-label="Next step">
        <h2>{next.title}</h2><p className="text-2">{next.text}</p>
        <Link className="btn btn-primary" href={next.href} onClick={() => { if (next.campaign) openApplicants(next.campaign); }}>{next.title}</Link>
      </section>
      {stats.length > 0 && <div className="stats">{stats.map(([label, value, href]) => <Link key={label} className="stat" href={href}><span>{label}</span><b>{value}</b></Link>)}</div>}
      <div className="biz-split">
        <Section id="pipeline" title="Campaign pipeline" action={<Link href="/agency/campaigns">View all campaigns</Link>}>
          {!campaigns.length
            ? <EmptyState title={brandFilter ? `No campaigns for ${brandFilter}` : "No campaigns yet"} action={<ButtonLink href="/agency/new" variant="secondary">{pending ? "Create campaign draft" : "Create campaign"}</ButtonLink>}>{pending ? "Save your first draft now. Creators can apply once you are approved and publish it." : "Post a brief with pay, deliverables and deadline, and creators can start applying."}</EmptyState>
            : <div className="biz-grid">{pipelineOrder(campaigns).slice(0, 6).map((c) => <PipelineCard key={c.id} c={c} agency={!brand} />)}</div>}
          <p className="muted small">Contact details appear only after you select a creator, the same consent rule as PR shortlists.</p>
        </Section>
        <ListGroup title="Shortcuts">
          {shortcuts.map(([href, label, hint, Icon]) => <ListRow key={href} href={href} tile={<Tile size="sm"><Icon /></Tile>} title={label} sub={hint} />)}
        </ListGroup>
      </div>
    </div>
  );
}
