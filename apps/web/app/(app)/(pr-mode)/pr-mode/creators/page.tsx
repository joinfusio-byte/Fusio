"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink, DummyBadge, EmptyState, PageHeader, Select } from "@fusio/ui";
import { inr, useLoad } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { Pending } from "../../../load";
import { loadShortlists } from "../../../../../features/pr-role/api";
import { ConsentBadge, Instagram, PrGuard, RowForm } from "../../../../../features/pr-role/ui";

export default function PrCreators() {
  const { data, error, reload } = useLoad(loadShortlists);
  const [q, setQ] = useState("");
  const [shortlistId, setShortlistId] = useState("");
  useEffect(() => { setQ(new URLSearchParams(location.search).get("q") ?? ""); }, []);
  useEffect(() => { if (!shortlistId && data?.length) setShortlistId(data[0]!.id); }, [data, shortlistId]);
  const needle = q.trim().toLowerCase();
  const creators = (data ?? []).flatMap((s) => s.rows.map((r) => ({ row: r, shortlist: s })))
    .filter(({ row }) => !needle || `${row.name} ${row.instagram ?? ""}`.toLowerCase().includes(needle));
  return (
    <PrGuard>
      <div className="page biz">
        <PageHeader title="Creators" sub="Creators on your shortlists. Payment details stay hidden until each creator approves sharing them."
          actions={data?.length ? <ButtonLink href="/pr-mode/new-shortlist" variant="secondary">Create shortlist</ButtonLink> : undefined} />
        {!data ? <Pending noTitle error={error} retry={reload} /> : !data.length
          ? <EmptyState title="No creators on your shortlists yet" action={<ButtonLink href="/pr-mode/new-shortlist">Create a shortlist first</ButtonLink>}>Create a shortlist, then add creators with their quotes.</EmptyState>
          : <div className="biz-two">
            <div className="col">
              <input className="input" type="search" aria-label="Search creators on your shortlists" placeholder="Search creators" value={q} onChange={(e) => setQ(e.target.value)} />
              {!creators.length && <EmptyState title={needle ? "No creator matches that search" : "No creators on your shortlists yet"}
                action={needle ? <button type="button" className="btn btn-secondary" onClick={() => setQ("")}>Clear search</button> : undefined}>
                {needle ? "Check the spelling, or clear the search to see every creator." : "Add a creator to a shortlist with their quote."}
              </EmptyState>}
              {creators.map(({ row, shortlist }) => (
                <article key={`${shortlist.id}-${row.id}`} className="card">
                  <div className="row between"><ConsentBadge consent={row.consent} />{isDummy(row.creatorId) && <DummyBadge />}</div>
                  <div className="col tight">
                    <h2>{row.name}</h2>
                    {row.instagram && <p><Instagram handle={row.instagram} /></p>}
                    <p className="muted small">{row.quotePaise != null ? `Quote ${inr(row.quotePaise)} · ` : ""}On <Link className="link" href={`/pr-mode/shortlists/${shortlist.id}`}>{shortlist.title}</Link></p>
                  </div>
                  {row.consent !== "approved" && <p className="muted small">Payment details hidden until the creator approves sharing them.</p>}
                </article>
              ))}
            </div>
            <div className="col">
              <Select label="Add to shortlist" value={shortlistId} onChange={setShortlistId} options={data.map((s): [string, string] => [s.id, s.title])} />
              {shortlistId && <RowForm shortlistId={shortlistId} onDone={() => void reload()} />}
            </div>
          </div>}
      </div>
    </PrGuard>
  );
}
