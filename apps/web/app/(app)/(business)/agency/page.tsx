"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { load } from "../../../../features/business/data";
import "../../../../features/business/business.css";

export default function Dashboard() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, campaigns, assignments } = data;
  if (!agency) return <EmptyState title="No business yet"><Link className="btn btn-primary" href="/agency/new">Set up your business</Link></EmptyState>;
  const total = (key: "waiting" | "toReview" | "toPay") => campaigns.reduce((sum, c) => sum + c[key], 0);
  const brand = agency.kind === "brand";
  const pending = agency.approvalStatus !== "approved";
  const assigned = assignments.filter((a) => a.assignmentStatus === "pending").length;
  // One next step: assignments and applicants first, then content, then payments.
  const next = assigned ? { title: "Answer brand assignments", text: `${assigned} campaign${assigned === 1 ? "" : "s"} assigned to your agency, waiting for your answer`, href: "/agency/campaigns", campaign: undefined }
    : total("waiting") ? { title: "Choose your creators", text: `${total("waiting")} waiting for your answer`, href: "/agency/applicants", campaign: campaigns.find((c) => c.waiting)?.id }
    : total("toReview") ? { title: "Check the content", text: `${total("toReview")} to review`, href: "/agency/deliverables", campaign: undefined }
    : total("toPay") ? { title: "Record your payments", text: `${total("toPay")} approved, not marked paid`, href: "/agency/deliverables", campaign: undefined }
    : pending ? { title: "Start a campaign draft", text: "Publishing unlocks after approval — drafts can be saved now, so set the pay, work and deadline ready to go.", href: "/agency/new", campaign: undefined }
    : { title: "Post a campaign", text: brand ? "Post it yourself, or assign it to an agency." : "Set the pay, work and deadline.", href: "/agency/new", campaign: undefined };
  return (<div className="bz">
    <h1>{agency.name}</h1>
    <p className="muted">{brand ? "Brand dashboard — your campaigns, creators and growth." : "Agency dashboard — campaigns, clients and payments."}</p>
    <section className="bz-next" aria-label="Next step">
      <h2>{next.title}</h2><p>{next.text}</p>
      <Link className="btn btn-primary" href={next.href} onClick={() => { if (next.campaign) sessionStorage.setItem("agency-campaign", next.campaign); }}>{next.title}</Link>
    </section>
    <div className="bz-stats">
      {(brand
        ? [["Applicants waiting", total("waiting"), "/agency/applicants"], ["Content to review", total("toReview"), "/agency/deliverables"], ["Creators selected", campaigns.reduce((sum, c) => sum + c.filled, 0), "/agency/growth"]] as const
        : [["Applicants waiting", total("waiting"), "/agency/applicants"], ["Content to review", total("toReview"), "/agency/deliverables"], ["Approved, not marked paid", total("toPay"), "/agency/deliverables"]] as const).map(([label, value, href]) => <Link key={label} href={href}><b>{value}</b>{label}</Link>)}
    </div>
    <Link className="btn btn-outline" href={brand ? "/agency/growth" : "/agency/finance"}>{brand ? "Investment, posts and cost per post" : "Invoices, profit and money due"}</Link>
    <Link className="btn btn-outline" href="/agency/campaigns">Your campaigns ({campaigns.length})</Link>
  </div>);
}
