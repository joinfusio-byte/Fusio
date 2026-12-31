"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { loadCommission } from "../../../../../features/pr-role/api";
import { PrGuard } from "../../../../../features/pr-role/ui";

export default function PrCommission() {
  const { data, error, reload } = useLoad(loadCommission);
  return (
    <PrGuard>
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>Commission</h1>
            <p>What your shortlists have earned, and what is still expected.</p>
          </div>
          <Link className="btn btn-outline" href="/pr-mode/shortlists">Open shortlists</Link>
        </div>
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {(data.expectedPaise > 0 || data.earnedPaise > 0) && <ul className="prr-totals" aria-label="Commission totals">
            {data.expectedPaise > 0 && <li><b>{inr(data.expectedPaise)}</b> expected</li>}
            {data.earnedPaise > 0 && <li><b>{inr(data.earnedPaise)}</b> earned</li>}
            {data.totalPaise > 0 && <li><b>{inr(data.totalPaise)}</b> total</li>}
          </ul>}
          {!data.items.length
            ? <EmptyState title="No commission yet"><p>Commission appears here once a shortlist you sent is approved and creators are paid.</p><Link className="btn btn-primary" href="/pr-mode/shortlists">Open shortlists</Link></EmptyState>
            : <ul className="prr-rows">{data.items.map((item) => (
              <li key={item.id} className="prr-row">
                <div className="prr-row-head"><b>{item.label}</b>{item.amountPaise != null && <span>{inr(item.amountPaise)}</span>}</div>
                <span className="prr-meta">{[item.status, item.createdAt && new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(" · ")}</span>
              </li>
            ))}</ul>}
        </>}
      </div>
    </PrGuard>
  );
}
