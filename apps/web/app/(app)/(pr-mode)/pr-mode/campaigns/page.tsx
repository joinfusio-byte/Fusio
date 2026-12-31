"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@fusio/ui";
import { useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { loadShortlists } from "../../../../../features/pr-role/api";
import { PrGuard, agencyText } from "../../../../../features/pr-role/ui";

export default function PrCampaigns() {
  const { data, error, reload } = useLoad(loadShortlists);
  const [created, setCreated] = useState("");
  useEffect(() => { setCreated(new URLSearchParams(location.search).get("created") ?? ""); }, []);
  return (
    <PrGuard>
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>My campaigns</h1>
            <p>PR campaigns live inside a Circle only — they are never posted publicly or on Discover.</p>
          </div>
          <Link className="btn btn-primary" href="/pr-mode/new-campaign">+ Post Circle campaign</Link>
        </div>
        {created && <p role="status" className="done">“{created}” is posted in its Circle. Circle only — not on Discover.</p>}
        <p className="prr-note"><b>Circle only — not on Discover</b>Only members of the Circle you pick can see a PR campaign. There is no public option.</p>
        <h2>Shortlists you are running</h2>
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {!data.length && <EmptyState title="No shortlists yet"><p>Start a shortlist, or post a campaign inside one of your Circles.</p><Link className="btn btn-primary" href="/pr-mode/new-shortlist">Create a shortlist</Link></EmptyState>}
          <div className="prr-grid">
            {data.map((s) => (
              <article key={s.id} className="card prr-card">
                <h2>{s.title}</h2>
                <p className="prr-meta">{agencyText(s)} · {s.rows.length} {s.rows.length === 1 ? "creator" : "creators"}</p>
                <Link className="btn btn-outline" href={`/pr-mode/shortlists/${s.id}`}>Open shortlist</Link>
              </article>
            ))}
          </div>
        </>}
      </div>
    </PrGuard>
  );
}
