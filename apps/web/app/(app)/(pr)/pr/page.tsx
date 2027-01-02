"use client";
import Link from "next/link";
import { DummyBadge, EmptyState, PageHeader } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { isDummy } from "../../../../lib/dummy";
import { BizPending } from "../../../../features/business/ui";

type Mine = { items: { campaignId: string; title: string; area: string; agencyName: string; rows: number }[] };
const load = () => api<Mine>("creator", "/pr");

export default function PrHome() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <BizPending error={error} retry={reload} title="Agency-invited sheets" stats={false} side={false} />;
  return (<div className="page biz">
    <PageHeader title="Agency-invited sheets" sub={`${data.items.length} ${data.items.length === 1 ? "campaign" : "campaigns"} an agency or brand invited you to build a creator list for. Expected and earned commission are on each sheet. This is separate from the approved PR role, which lives in PR mode.`} />
    {!data.items.length && <EmptyState title="No invited sheets yet">
      <p>Open the invite link an agency or brand sent you, and the campaign sheet will appear here. Creators can also <Link className="link" href="/pr-mode/request">request the PR role</Link> to run their own shortlists.</p>
    </EmptyState>}
    <div className="biz-grid">{data.items.map((c) => (
      <article key={c.campaignId} className="card">
        {isDummy(c.campaignId) && <div className="row"><DummyBadge /></div>}
        <div className="col tight">
          <h2>{c.title}</h2>
          <p className="muted small">{c.agencyName} · {c.area}</p>
        </div>
        <p><b>{c.rows}</b> {c.rows === 1 ? "creator" : "creators"} listed</p>
        <Link className="btn btn-soft" href={`/pr/${c.campaignId}`}>Open sheet</Link>
      </article>
    ))}</div>
  </div>);
}
