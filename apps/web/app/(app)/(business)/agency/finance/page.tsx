"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { useState } from "react";
import { api, inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import "../../../../../features/business/business.css";

type Invoice = { id: string; number: number; billTo: string; description: string; amountPaise: number; gstPaise: number; totalPaise: number; issuedOn: string; status: string };
type Campaign = { id: string; title: string; brandId: string; brandName: string; brandBudgetPaise: number | null };
type Finance = { brandTotalPaise: number; pendingInPaise: number; creatorCommittedPaise: number; creatorPaidPaise: number; prExpectedPaise: number; prEarnedPaise: number; profitPaise: number; pendingOutPaise: number; monthly: { month: string; profitPaise: number }[]; definitions: string };

const load = async () => {
  const me = await api<{ agencies: { agencyId: string; kind?: string; name: string }[] }>("agency", "/me");
  const agency = me.agencies.find((a) => a.kind === "agency");
  if (!agency) return { agency: null, finance: null, invoices: [] as Invoice[], campaigns: [] as Campaign[], brand: me.agencies.some((a) => a.kind === "brand") };
  const [finance, list] = await Promise.all([
    api<Finance>("agency", `/agency/finance?agencyId=${agency.agencyId}`),
    api<{ items: Invoice[]; campaigns: Campaign[] }>("agency", `/agency/invoices?agencyId=${agency.agencyId}`),
  ]);
  return { agency, finance, invoices: list.items, campaigns: list.campaigns, brand: me.agencies.some((a) => a.kind === "brand") };
};
const monthName = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });

export default function FinancePage() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const act = (path: string, body?: object) => { setFailed(""); api("agency", path, "POST", body).then(reload, (e: Error) => setFailed(e.message)); };
  if (!data) return <Pending error={error} retry={reload} />;
  if (!data.agency || !data.finance) return (<div className="bz"><h1>Finance</h1><EmptyState title="Finance is for agencies"><p>{data.brand ? "Your brand account sees investment, posts and cost per post on the Growth page." : "Register an agency to see invoices and profit here."}</p>{data.brand ? <Link className="btn btn-primary" href="/agency/growth">Open Growth</Link> : <Link className="btn btn-primary" href="/agency/new">Register your agency</Link>}</EmptyState></div>);
  const f = data.finance;
  const chosen = data.campaigns.find((c) => c.id === campaignId) ?? data.campaigns[0];
  const peak = Math.max(...f.monthly.map((m) => Math.abs(m.profitPaise)), 1);
  const cards: [string, number, string][] = [
    ["Brand total", f.brandTotalPaise, "Agency invoices, before GST"],
    ["Profit", f.profitPaise, "Brand total minus paid creators and earned PR"],
    ["Pending in", f.pendingInPaise, "Unpaid brand invoices, including GST"],
    ["Pending out", f.pendingOutPaise, "Creators not Paid plus PR not yet earned"],
    ["Creator fees paid", f.creatorPaidPaise, `Of ${inr(f.creatorCommittedPaise)} committed from Selected`],
    ["PR commission earned", f.prEarnedPaise, `Of ${inr(f.prExpectedPaise)} expected`],
  ];
  return (<div className="bz">
    <h1>Finance</h1>
    <p className="muted">Agency money for {data.agency.name}: what brands owe you, what you owe creators and PR. Records only — payments happen outside Fusio.</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {cards.some(([, value]) => value !== 0) && <div className="bz-grid">{cards.filter(([, value]) => value !== 0).map(([label, value, hint]) => (
      <article key={label} className="bz-card"><span className="bz-pill">{label}</span><h2>{inr(value)}</h2><p className="muted small">{hint}</p></article>
    ))}</div>}
    {f.monthly.some((m) => m.profitPaise !== 0) && <section className="bz-card" aria-label="Monthly profit">
      <h2>Monthly profit</h2>
      <div className="fin-bars">{f.monthly.map((m) => (
        <div key={m.month} className="fin-bar"><span>{inr(m.profitPaise)}</span><i style={{ height: `${Math.max(Math.round(Math.abs(m.profitPaise) / peak * 100), 4)}%` }} className={m.profitPaise < 0 ? "neg" : ""} /><b>{monthName(m.month)}</b></div>
      ))}</div>
      <p className="muted small">{f.definitions}</p>
    </section>}
    <section className="bz-card">
      <h2>New agency invoice</h2>
      {!data.campaigns.length ? <p className="muted">No brand campaign you run yet. When a brand assigns you a campaign and you accept, you can invoice the brand here.</p> : (
        <form className="col" onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const gst = Number(form.get("gstPercent"));
          act("/agency/invoices", {
            agencyId: data.agency!.agencyId, brandId: chosen!.brandId, campaignId: chosen!.id,
            description: String(form.get("description") || chosen!.title),
            amountPaise: Math.round(Number(form.get("amount")) * 100),
            ...(String(form.get("gstin") || "").trim() ? { gstin: String(form.get("gstin")).trim().toUpperCase() } : {}),
            ...(gst > 0 ? { gstBps: Math.round(gst * 100) } : {}),
          });
        }}>
          <label>Campaign<select className="input" value={chosen?.id ?? ""} onChange={(e) => setCampaignId(e.target.value)}>{data.campaigns.map((c) => <option key={c.id} value={c.id}>{c.title} — {c.brandName}</option>)}</select></label>
          <label>Amount in rupees, before GST<input key={chosen?.id} className="input" name="amount" type="number" min={1} step={1} required defaultValue={chosen?.brandBudgetPaise ? chosen.brandBudgetPaise / 100 : ""} /></label>
          <label>Description<input className="input" name="description" maxLength={500} defaultValue={chosen?.title ?? ""} key={`d-${chosen?.id}`} required /></label>
          <label>GSTIN (only if adding GST)<input className="input" name="gstin" maxLength={15} autoCapitalize="characters" /></label>
          <label>GST percent (optional)<input className="input" name="gstPercent" type="number" min={0} max={40} step="0.01" placeholder="18" /></label>
          <button type="submit" className="btn btn-primary">Create invoice</button>
        </form>
      )}
    </section>
    <h2>Agency invoices</h2>
    {!data.invoices.length && <EmptyState title="No agency invoices yet"><p>When a brand campaign is ready to bill, create the invoice above and it will be listed here.</p></EmptyState>}
    <div className="bz-grid">{data.invoices.map((invoice) => (
      <article key={invoice.id} className="bz-card">
        <span className="bz-pill">#{invoice.number} · {invoice.status}</span>
        <h3>{inr(invoice.totalPaise)}</h3>
        <p>{invoice.description}</p>
        <p className="muted small">To {invoice.billTo} · {invoice.issuedOn}{invoice.gstPaise ? ` · includes ${inr(invoice.gstPaise)} GST` : ""}</p>
        {invoice.status === "pending" && <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/agency/invoices/${invoice.id}/paid`)}>Mark as paid</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/agency/invoices/${invoice.id}/cancel`)}>Cancel invoice</button>
        </div>}
      </article>
    ))}</div>
  </div>);
}
