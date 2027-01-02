"use client";
import Link from "next/link";
import { Badge, ButtonLink, DummyBadge, EmptyState, PageHeader } from "@fusio/ui";
import { inr, useLoad } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { Pending } from "../../../load";
import { loadShortlists } from "../../../../../features/pr-role/api";
import { PrGuard, agencyText, commissionText, words } from "../../../../../features/pr-role/ui";

export default function Shortlists() {
  const { data, error, reload } = useLoad(loadShortlists);
  return (
    <PrGuard>
      <div className="page biz">
        <PageHeader title="Shortlists" sub="Creator lists for brands and agencies. Payment details stay hidden until each creator approves sharing them."
          actions={data?.length ? <ButtonLink href="/pr-mode/new-shortlist">Create shortlist</ButtonLink> : undefined} />
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {!data.length && <EmptyState title="No shortlists yet" action={<ButtonLink href="/pr-mode/new-shortlist">Create a shortlist</ButtonLink>}>Create your first shortlist for a brand or agency, then add creators with their quotes.</EmptyState>}
          <div className="biz-grid">
            {data.map((s) => {
              const approved = s.rows.filter((r) => r.consent === "approved").length;
              const quotes = s.rows.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0);
              return (
                <article key={s.id} className="card">
                  {(s.status || isDummy(s.id)) && <div className="row">{s.status && <Badge tone="info">{words(s.status)}</Badge>}{isDummy(s.id) && <DummyBadge />}</div>}
                  <div className="col tight">
                    <h2>{s.title}</h2>
                    <p className="muted small">{agencyText(s)} · {commissionText(s)}</p>
                  </div>
                  {s.rows.length > 0 && <p><b>{s.rows.length}</b> {s.rows.length === 1 ? "creator" : "creators"}{approved > 0 && <> · {approved} approved sharing</>}{quotes > 0 && <> · quotes {inr(quotes)}</>}</p>}
                  <Link className="btn btn-soft" href={`/pr-mode/shortlists/${s.id}`}>Open shortlist</Link>
                </article>
              );
            })}
          </div>
        </>}
      </div>
    </PrGuard>
  );
}
