"use client";
import Link from "next/link";
import { useState } from "react";
import { APPLICATION_STEPS, ConfirmDialog, EmptyState, StatusTracker } from "@fusio/ui";
import { api, quoteText, toCard, useLoad, type ApiCampaign, type Application, apiAll } from "../../../lib/api";
import { Pending } from "../load";
import { Review } from "../review";

const PAST = ["Paid", "Rejected", "Withdrawn", "Closed", "Cancelled"];
// Barter work is finished once approved.
const done = (a: Application) => a.status === "Paid" || (a.status === "Approved" && !a.quotePaise);
const load = async () => {
  const [mine, open] = await Promise.all([apiAll<Application>("creator", "/me/applications"), apiAll<ApiCampaign>("creator", "/campaigns")]);
  return { items: mine.items, open: new Map(open.items.map((c) => [c.id, toCard(c).slug])) };
};

export default function MyCampaigns() {
  const [tab, setTab] = useState("Active");
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const shown = data.items.filter((a) => (tab === "Past") === (PAST.includes(a.status) || done(a)));
  const withdraw = (id: string) => { setFailed(""); api("creator", `/applications/${id}/withdraw`, "POST").then(reload, (x: Error) => setFailed(x.message)); };
  const cancel = (id: string) => { setFailed(""); api("creator", `/applications/${id}/status`, "PATCH", { status: "Cancelled", reason: "Creator cancelled barter work" }).then(reload, (x: Error) => setFailed(x.message)); };
  return (<>
    <h1>My Campaigns</h1>
    <div className="seg" style={{ justifySelf: "start" }}>{["Active", "Past"].map((t) => <button key={t} className={t === tab ? "on" : ""} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!shown.length && <EmptyState title={`No ${tab.toLowerCase()} campaigns`} />}
    {shown.map((a) => {
      const step = APPLICATION_STEPS.find((s) => s === a.status);
      const slug = data.open.get(a.campaignId);
      return (
        <article key={a.id} className="card col">
          <div className="row" style={{ justifyContent: "space-between" }}><h2>{a.campaignTitle}</h2><span className="badge b-applied">{a.status}</span></div>
          <p className="muted">{a.agencyName} · Your quote: {quoteText(a.quotePaise)}</p>
          {step && <details><summary>Status history</summary><StatusTracker current={step} unpaid={!a.quotePaise} /></details>}
          {done(a) && <Review side="creator" applicationId={a.id} about={a.agencyName} review={a} onSaved={reload} />}
          {["Selected", "Content Submitted", "Approved"].includes(a.status) && !done(a) && <Link className="btn btn-primary" href="/deliverables">Deliverables</Link>}
          {!a.quotePaise && (a.status === "Selected" || a.status === "Content Submitted") && <ConfirmDialog trigger="Cancel this work" title="Cancel this barter work?" onConfirm={() => cancel(a.id)}>Use this if you did not receive what was offered, or cannot do the work. This cannot be undone.</ConfirmDialog>}
          {slug && <Link className="btn btn-outline" href={`/campaigns/${slug}`}>View campaign</Link>}
          {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog trigger="Withdraw" title="Withdraw this application?" onConfirm={() => withdraw(a.id)}>You can apply again while the campaign is open.</ConfirmDialog>}
        </article>
      );
    })}
  </>);
}
