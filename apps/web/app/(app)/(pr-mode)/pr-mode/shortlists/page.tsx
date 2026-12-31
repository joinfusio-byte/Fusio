"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { loadShortlists } from "../../../../../features/pr-role/api";
import { PrGuard, agencyText, commissionText } from "../../../../../features/pr-role/ui";

export default function Shortlists() {
  const { data, error, reload } = useLoad(loadShortlists);
  return (
    <PrGuard>
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>Shortlists</h1>
            <p>Creator lists for brands and agencies. Payment details stay hidden until each creator approves sharing them.</p>
          </div>
          <Link className="btn btn-primary" href="/pr-mode/new-shortlist">Create shortlist</Link>
        </div>
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {!data.length && <EmptyState title="No shortlists yet"><p>Create your first shortlist for a brand or agency, then add creators with their quotes.</p><Link className="btn btn-primary" href="/pr-mode/new-shortlist">Create a shortlist</Link></EmptyState>}
          <div className="prr-grid">
            {data.map((s) => {
              const approved = s.rows.filter((r) => r.consent === "approved").length;
              const quotes = s.rows.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0);
              return (
                <article key={s.id} className="card prr-card">
                  <div className="prr-row-head"><h2>{s.title}</h2>{s.status && <span className="prr-pill">{s.status}</span>}</div>
                  <p className="prr-meta">{agencyText(s)} · {commissionText(s)}</p>
                  {s.rows.length > 0 && <p><b>{s.rows.length}</b> {s.rows.length === 1 ? "creator" : "creators"}{approved > 0 && <> · {approved} approved sharing</>}{quotes > 0 && <> · quotes {inr(quotes)}</>}</p>}
                  <Link className="btn btn-primary" href={`/pr-mode/shortlists/${s.id}`}>Open shortlist</Link>
                </article>
              );
            })}
          </div>
        </>}
      </div>
    </PrGuard>
  );
}
