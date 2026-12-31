"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EmptyState } from "@fusio/ui";
import { inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { consentLabel, loadShortlists } from "../../../../../features/pr-role/api";
import { PrGuard, RowForm } from "../../../../../features/pr-role/ui";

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
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>Creators</h1>
            <p>Creators on your shortlists. Payment details stay hidden until each creator approves sharing them.</p>
          </div>
          <Link className="btn btn-primary" href="/pr-mode/new-shortlist">Create shortlist</Link>
        </div>
        <input className="input" type="search" aria-label="Search creators on your shortlists" placeholder="Search creators, campaigns…" value={q} onChange={(e) => setQ(e.target.value)} />
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {!creators.length && <EmptyState title={needle ? "No creator matches that search" : "No creators on your shortlists yet"}>{needle ? <><p>Check the spelling, or clear the search to see every creator.</p><button type="button" className="btn btn-primary" onClick={() => setQ("")}>Clear search</button></> : <p>Add a creator to a shortlist below, with their quote and payment details.</p>}</EmptyState>}
          {!!creators.length && (
            <ul className="prr-rows">
              {creators.map(({ row, shortlist }) => (
                <li key={`${shortlist.id}-${row.id}`} className="prr-row">
                  <div className="prr-row-head">
                    <b>{row.name}{row.instagram && <> · <a href={`https://www.instagram.com/${row.instagram}/`} target="_blank" rel="noreferrer">@{row.instagram}</a></>}</b>
                    <span className={`prr-pill${row.consent === "approved" ? " sage" : row.consent === "declined" || row.consent === "rejected" ? " blush" : ""}`}>{consentLabel(row.consent)}</span>
                  </div>
                  <span className="prr-meta">{row.quotePaise != null ? `Quote ${inr(row.quotePaise)} · ` : ""}On <Link href={`/pr-mode/shortlists/${shortlist.id}`}>{shortlist.title}</Link></span>
                  {row.consent !== "approved" && <span className="prr-hidden">Payment details hidden until the creator approves sharing them.</span>}
                </li>
              ))}
            </ul>
          )}
          {data.length ? <>
            <label>Add to shortlist
              <select className="input" value={shortlistId} onChange={(e) => setShortlistId(e.target.value)}>
                {data.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </label>
            {shortlistId && <RowForm shortlistId={shortlistId} onDone={() => void reload()} />}
          </> : <Link className="btn btn-primary" href="/pr-mode/new-shortlist">Create a shortlist first</Link>}
        </>}
      </div>
    </PrGuard>
  );
}
