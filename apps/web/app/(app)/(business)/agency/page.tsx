"use client";
import Link from "next/link";
import { useState } from "react";
import { ClipboardList, CurrencyInr, EmptyState, FileCheck2, ListChecks, Megaphone, MessagesSquare, UsersRound } from "@fusio/ui";
import { Shortcuts, Stats, type Shortcut } from "../../../../features/shell/home-kit";
import { useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { load } from "../../../../features/business/data";
import { PipelineCard, pipelineOrder } from "../../../../features/business/pipeline";
import "../../../../features/business/business.css";

/** Brand and Agency share this dashboard + pipeline. Agency adds the brand
 *  switcher and Finance; a brand sees Growth, never finance or margin.
 *  Stat tiles hide at zero — no invented or empty proof. */
export default function Dashboard() {
  const { data, error, reload } = useLoad(load);
  const [brandFilter, setBrandFilter] = useState("");
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, campaigns: all, assignments } = data;
  if (!agency) return <EmptyState title="No business yet"><Link className="btn btn-primary" href="/agency/new">Set up your business</Link></EmptyState>;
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
    : pending ? { title: "Start a campaign draft", text: "Publishing unlocks after approval — drafts can be saved now, so set the pay, work and deadline ready to go.", href: "/agency/new", campaign: undefined }
    : { title: "Post a campaign", text: brand ? "Post it yourself, or assign it to an agency." : "Set the pay, work and deadline.", href: "/agency/new", campaign: undefined };
  const stats: [string, number, string][] = ([
    ["Live campaigns", campaigns.filter((c) => c.status === "published" && !c.removed).length, "/agency/campaigns"],
    ["Applicants waiting", total("waiting"), "/agency/applicants"],
    ["Content to review", total("toReview"), "/agency/deliverables"],
    brand ? ["Creators selected", total("filled"), "/agency/growth"] : ["Approved, not marked paid", total("toPay"), "/agency/deliverables"],
  ] as [string, number, string][]).filter(([, value]) => value > 0);
  const shortcuts: Shortcut[] = [
    ["/agency/campaigns", "Campaigns", "Drafts, live and closed", ClipboardList],
    ["/agency/applicants", "Applicants", "Shortlist and select", ListChecks],
    ["/agency/deliverables", "Deliverables", "Review content, mark paid", FileCheck2],
    brand ? ["/agency/growth", "Growth", "Spend, posts, cost per post", Megaphone] : ["/agency/finance", "Finance", "Payments and margin", CurrencyInr],
    ...(brand ? [] : [["/agency/team", "Team", "People and clients", UsersRound] as Shortcut]),
    ["/agency/community", "Circles", "Reach local creators", MessagesSquare],
  ];
  return (<div className="bz">
    <div className="bz-head">
      <div>
        <h1>{agency.name}</h1>
        <p className="muted">{brand ? "Your campaigns, creators and growth." : "Campaigns for every brand you run, in one pipeline."}</p>
      </div>
    </div>
    {!brand && brands.length > 1 && (
      <label className="bz-switch">Brand
        <select className="input" value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} aria-label="Show campaigns for">
          <option value="">All brands</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </label>
    )}
    <Stats items={stats} />
    <div className="hx-cols hx-split">
    <section className="bz-next hx-top" aria-label="Next step">
      <h2>{next.title}</h2><p>{next.text}</p>
      <Link className="btn btn-primary" href={next.href} onClick={() => { if (next.campaign) sessionStorage.setItem("agency-campaign", next.campaign); }}>{next.title}</Link>
    </section>
    <div className="hx-main">
    <section className="bz-pipeline" aria-label="Campaign pipeline">
      <div className="bz-head"><h2>Campaign pipeline</h2><Link className="btn btn-ghost btn-sm" href="/agency/campaigns">View all campaigns</Link></div>
      {!campaigns.length
        ? <EmptyState title={brandFilter ? `No campaigns for ${brandFilter}` : "No campaigns yet"}><p>{pending ? "Save your first draft now. Creators can apply once you are approved and publish it." : "Post a brief with pay, deliverables and deadline, and creators can start applying."}</p><Link className="btn btn-primary" href="/agency/new">{pending ? "Create campaign draft" : "Create campaign"}</Link></EmptyState>
        : <div className="bz-grid">{pipelineOrder(campaigns).slice(0, 6).map((c) => <PipelineCard key={c.id} c={c} agency={!brand} />)}</div>}
      <p className="muted small">Contact details appear only after you select a creator — the same consent rule as PR shortlists.</p>
    </section>
    </div>
    <Shortcuts items={shortcuts} className="hx-bottom" />
    </div>
  </div>);
}
