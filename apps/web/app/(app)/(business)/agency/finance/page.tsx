"use client";
import { useState } from "react";
import { Alert, Badge, ButtonLink, DummyBadge, EmptyState, NumberField, PageHeader, Section, Select, Stat } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { BizPending, Confirm } from "../../../../../features/business/ui";
import { fmtDate } from "../../../../../lib/format";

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
  if (!data) return <BizPending error={error} retry={reload} title="Finance" />;
  if (!data.agency || !data.finance) return (<div className="page biz"><PageHeader title="Finance" /><EmptyState title="Finance is for agencies" action={data.brand ? <ButtonLink href="/agency/growth">Open Growth</ButtonLink> : <ButtonLink href="/agency/new">Register your agency</ButtonLink>}>{data.brand ? "Your brand account sees investment, posts and cost per post on the Growth page." : "Register an agency to see invoices and profit here."}</EmptyState></div>);
  const f = data.finance;
  const chosen = data.campaigns.find((c) => c.id === campaignId) ?? data.campaigns[0];
  const peak = Math.max(...f.monthly.map((m) => Math.abs(m.profitPaise)), 1);
  const cards = ([
    ["Brand total", f.brandTotalPaise, "Agency invoices, before GST"],
    ["Profit", f.profitPaise, "Brand total minus paid creators and earned PR"],
    ["Pending in", f.pendingInPaise, "Unpaid brand invoices, including GST"],
    ["Pending out", f.pendingOutPaise, "Creators not Paid plus PR not yet earned"],
    ["Creator fees paid", f.creatorPaidPaise, `Of ${inr(f.creatorCommittedPaise)} committed from Selected`],
    ["PR commission earned", f.prEarnedPaise, `Of ${inr(f.prExpectedPaise)} expected`],
  ] as [string, number, string][]).filter(([, value]) => value !== 0);
  return (<div className="page biz">
    <PageHeader title="Finance" sub={`Agency money for ${data.agency.name}: what brands owe you, what you owe creators and PR. Records only - payments happen outside Fusio.`} />
    {failed && <Alert tone="danger" title={failed} />}
    {cards.length > 0 && <div className="stats">{cards.map(([label, value, hint]) => <Stat key={label} label={label} value={inr(value)} note={hint} plum={label === "Profit"} />)}</div>}
    <div className="biz-two">
      <div className="col">
        <Section id="invoices" title="Agency invoices">
          {!data.invoices.length && <EmptyState title="No agency invoices yet">When a brand campaign is ready to bill, create the invoice and it will be listed here.</EmptyState>}
          {data.invoices.length > 0 && <div className="biz-grid">{data.invoices.map((invoice) => (
            <article key={invoice.id} className="card">
              <div className="row between">
                <span className="small muted">#{invoice.number}</span>
                <div className="row">{isDummy(invoice.id) && <DummyBadge />}<Badge tone={invoice.status === "paid" ? "paid" : invoice.status === "pending" ? "warning" : "danger"}>{invoice.status}</Badge></div>
              </div>
              <h3 className="money">{inr(invoice.totalPaise)}</h3>
              <p>{invoice.description}</p>
              <p className="muted small">To {invoice.billTo} · {fmtDate(invoice.issuedOn)}{invoice.gstPaise ? ` · includes ${inr(invoice.gstPaise)} GST` : ""}</p>
              {invoice.status === "pending" && <div className="row">
                <button type="button" className="btn btn-soft btn-sm" onClick={() => act(`/agency/invoices/${invoice.id}/paid`)}>Mark as paid</button>
                <Confirm variant="ghost" danger trigger="Cancel invoice" title={`Cancel invoice #${invoice.number}?`} onConfirm={() => act(`/agency/invoices/${invoice.id}/cancel`)}>The invoice stays in the list as cancelled.</Confirm>
              </div>}
            </article>
          ))}</div>}
        </Section>
        {f.monthly.some((m) => m.profitPaise !== 0) && <section className="card" aria-label="Monthly profit">
          <h2>Monthly profit</h2>
          <ul className="col tight">{f.monthly.map((m) => (
            <li key={m.month} className="biz-month">
              <span className="small muted">{monthName(m.month)}</span>
              <div className="progress" aria-hidden><span style={{ width: `${(Math.abs(m.profitPaise) / peak) * 100}%` }} /></div>
              <b className="num small">{m.profitPaise < 0 ? `Loss ${inr(-m.profitPaise)}` : inr(m.profitPaise)}</b>
            </li>
          ))}</ul>
          <p className="muted small">{f.definitions}</p>
        </section>}
      </div>
      <section className="card" aria-label="New agency invoice">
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
            <Select label="Campaign" value={chosen?.id ?? ""} onChange={setCampaignId} options={data.campaigns.map((c) => [c.id, `${c.title} - ${c.brandName}`] as const)} />
            <label className="field"><span className="label">Amount in rupees, before GST</span><NumberField key={chosen?.id} name="amount" min={1} required defaultValue={chosen?.brandBudgetPaise ? chosen.brandBudgetPaise / 100 : ""} /></label>
            <label className="field"><span className="label">Description</span><input key={`d-${chosen?.id}`} className="input" name="description" maxLength={500} defaultValue={chosen?.title ?? ""} required /></label>
            <label className="field"><span className="label">GSTIN (only if adding GST)</span><input className="input" name="gstin" maxLength={15} autoCapitalize="characters" /></label>
            <label className="field"><span className="label">GST percent (optional)</span><NumberField name="gstPercent" decimal min={0} max={40} placeholder="18" /></label>
            <button type="submit" className="btn btn-primary">Create invoice</button>
          </form>
        )}
      </section>
    </div>
  </div>);
}
