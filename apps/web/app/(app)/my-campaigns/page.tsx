"use client";
import Link from "next/link";
import { useState } from "react";
import { APPLICATION_STEPS, ConfirmDialog, EmptyState, StatusTracker } from "@fusio/ui";
import { api, inr, toCard, useLoad, type ApiCampaign, type Application, type Page } from "../../../lib/api";
import { Pending } from "../load";
import { Review } from "../review";

const PAST = ["Paid", "Rejected", "Withdrawn", "Closed", "Cancelled"];
const load = async () => {
  const [mine, open] = await Promise.all([api<Page<Application>>("creator", "/me/applications?limit=50"), api<Page<ApiCampaign>>("creator", "/campaigns?limit=50")]);
  return { items: mine.items, open: new Map(open.items.map((c) => [c.id, toCard(c).slug])) };
};

export default function MyCampaigns() {
  const [tab, setTab] = useState("Active");
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const shown = data.items.filter((a) => (tab === "Past") === PAST.includes(a.status));
  const withdraw = (id: string) => { setFailed(""); api("creator", `/applications/${id}/withdraw`, "POST").then(reload, (x: Error) => setFailed(x.message)); };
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
          <p className="muted">{a.agencyName} · Your quote {inr(a.quotePaise)}</p>
          {step && <details><summary>Status history</summary><StatusTracker current={step} /></details>}
          {a.status === "Paid" && <Review side="creator" applicationId={a.id} about={a.agencyName} review={a} onSaved={reload} />}
          {["Selected", "Content Submitted", "Approved"].includes(a.status) && <Link className="btn btn-primary" href="/deliverables">Deliverables</Link>}
          {slug && <Link className="btn btn-outline" href={`/campaigns/${slug}`}>View campaign</Link>}
          {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog trigger="Withdraw" title="Withdraw this application?" onConfirm={() => withdraw(a.id)}>You can apply again while the campaign is open.</ConfirmDialog>}
        </article>
      );
    })}
  </>);
}
