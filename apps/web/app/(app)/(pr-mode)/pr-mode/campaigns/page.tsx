"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { loadPrCampaigns, type PrCampaign } from "../../../../../features/pr-role/api";
import { PrGuard } from "../../../../../features/pr-role/ui";

const day = (d?: string) => d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
const pay = (c: PrCampaign) => c.payType === "barter" ? `Barter${c.barter ? ` — ${c.barter}` : ""}`
  : c.minPaise != null && c.maxPaise != null ? (c.minPaise === c.maxPaise ? inr(c.minPaise) : `${inr(c.minPaise)}–${inr(c.maxPaise)}`) : "";
const label = (s: string) => s === "published" ? "Live in Circle" : s[0]?.toUpperCase() + s.slice(1);

/** PR campaigns are Circle-only by construction: no public/Discover option,
 *  here or in the form. Shortlists live on their own page, not duplicated here. */
export default function PrCampaigns() {
  const { data, error, reload } = useLoad(loadPrCampaigns);
  const [created, setCreated] = useState("");
  const [failed, setFailed] = useState("");
  useEffect(() => { setCreated(new URLSearchParams(location.search).get("created") ?? ""); }, []);
  const act = (id: string, action: string) => { setFailed(""); api("creator", `/pr-role/campaigns/${id}/${action}`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (
    <PrGuard>
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>Circle campaigns</h1>
            <p>Posted inside one Circle only — never publicly, never on Discover.</p>
          </div>
          <Link className="btn btn-primary" href="/pr-mode/new-campaign">+ Post Circle campaign</Link>
        </div>
        {created && <p role="status" className="done">“{created}” is saved. Publish it below to show it in its Circle — Circle only, not on Discover.</p>}
        {failed && <p role="alert" className="msg err">{failed}</p>}
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {!data.length && <EmptyState title="No Circle campaigns yet"><p>Post a brief inside a Circle you belong to. Only that Circle&apos;s members can see and apply.</p><Link className="btn btn-primary" href="/pr-mode/new-campaign">Post Circle campaign</Link></EmptyState>}
          <div className="prr-grid">
            {data.map((c) => (
              <article key={c.id} className="card prr-card">
                <div className="prr-row-head">
                  <span className={`prr-pill${c.status === "published" ? " sage" : c.status === "draft" ? " blush" : ""}`}>{label(c.status)}</span>
                  <span className="prr-pill">Circle only</span>
                </div>
                <h2>{c.title}</h2>
                <p className="prr-meta">{[c.circles.join(", "), [c.city, c.area].filter(Boolean).join(", "), c.deliverables, pay(c), c.deadline ? `Apply by ${day(c.deadline)}` : ""].filter(Boolean).join(" · ")}</p>
                {(!!c.applicants || !!c.filled) && <p>{[c.applicants ? `${c.applicants} applied` : "", c.filled ? `${c.filled}${c.spots ? ` of ${c.spots}` : ""} spots filled` : ""].filter(Boolean).join(" · ")}</p>}
                <div className="prr-actions">
                  {c.status === "draft" && <button type="button" className="btn btn-primary btn-sm" onClick={() => act(c.id, "publish")}>Publish in Circle</button>}
                  {c.status === "published" && <button type="button" className="btn btn-outline btn-sm" onClick={() => act(c.id, "pause")}>Pause</button>}
                  {c.status === "paused" && <button type="button" className="btn btn-primary btn-sm" onClick={() => act(c.id, "resume")}>Resume</button>}
                  {(c.status === "published" || c.status === "paused") && <ConfirmDialog trigger="Close" title={`Close ${c.title}?`} onConfirm={() => act(c.id, "close")}>No one else can apply. Waiting applications are marked Closed.</ConfirmDialog>}
                  {c.status !== "draft" && <Link className="btn btn-outline btn-sm" href={`/campaigns/${c.id}`}>Open campaign</Link>}
                </div>
              </article>
            ))}
          </div>
        </>}
      </div>
    </PrGuard>
  );
}
