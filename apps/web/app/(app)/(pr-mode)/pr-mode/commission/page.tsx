"use client";
import { ButtonLink, EmptyState, PageHeader } from "@fusio/ui";
import { inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { loadCommission } from "../../../../../features/pr-role/api";
import { PrGuard, words } from "../../../../../features/pr-role/ui";

export default function PrCommission() {
  const { data, error, reload } = useLoad(loadCommission);
  return (
    <PrGuard>
      <div className="page biz">
        <PageHeader title="Commission" sub="What your shortlists have earned, and what is still expected."
          actions={data?.items.length ? <ButtonLink href="/pr-mode/shortlists" variant="secondary">Open shortlists</ButtonLink> : undefined} />
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {(data.expectedPaise > 0 || data.earnedPaise > 0) && <ul className="stats" aria-label="Commission totals">
            {data.expectedPaise > 0 && <li className="stat"><span>Expected</span><b>{inr(data.expectedPaise)}</b></li>}
            {data.earnedPaise > 0 && <li className="stat"><span>Earned</span><b>{inr(data.earnedPaise)}</b></li>}
            {data.totalPaise > 0 && <li className="stat"><span>Total</span><b>{inr(data.totalPaise)}</b></li>}
          </ul>}
          {!data.items.length
            ? <EmptyState title="No commission yet" action={<ButtonLink href="/pr-mode/shortlists">Open shortlists</ButtonLink>}>Commission appears here once a shortlist you sent is approved and creators are paid.</EmptyState>
            : <div className="list" role="list">{data.items.map((item) => (
              <div key={item.id} className="list-row" role="listitem">
                <span className="list-main"><b>{item.label}</b><span>{[item.status && words(item.status), item.createdAt && new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(" · ")}</span></span>
                {item.amountPaise != null && <span className="list-end money">{inr(item.amountPaise)}</span>}
              </div>
            ))}</div>}
        </>}
      </div>
    </PrGuard>
  );
}
