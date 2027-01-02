"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, Badge, ButtonLink, DummyBadge, EmptyState, PageHeader } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { Pending } from "../../../load";
import { loadPrCampaigns, type PrCampaign } from "../../../../../features/pr-role/api";
import { PrGuard, words } from "../../../../../features/pr-role/ui";
import { Confirm } from "../../../../../features/business/ui";

const day = (d?: string) => d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
const pay = (c: PrCampaign) => c.payType === "barter" ? `Barter${c.barter ? ` - ${c.barter}` : ""}`
  : c.minPaise != null && c.maxPaise != null ? (c.minPaise === c.maxPaise ? inr(c.minPaise) : `${inr(c.minPaise)}-${inr(c.maxPaise)}`) : "";
const label = (s: string) => s === "published" ? "Live in Circle" : words(s);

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
      <div className="page biz">
        <PageHeader title="Circle campaigns" sub="Posted inside one Circle only - never publicly, never on Discover."
          actions={data?.length ? <ButtonLink href="/pr-mode/new-campaign">Post Circle campaign</ButtonLink> : undefined} />
        {created && <Alert tone="success" title={`“${created}” is saved.`}>Publish it below to show it in its Circle - Circle only, not on Discover.</Alert>}
        {failed && <Alert tone="danger" title={failed} />}
        {!data ? <Pending noTitle error={error} retry={reload} /> : <>
          {!data.length && <EmptyState title="No Circle campaigns yet" action={<ButtonLink href="/pr-mode/new-campaign">Post Circle campaign</ButtonLink>}>Post a brief inside a Circle you belong to. Only that Circle&apos;s members can see and apply.</EmptyState>}
          <div className="biz-grid">
            {data.map((c) => (
              <article key={c.id} className="card">
                <div className="row">
                  <Badge tone={c.status === "published" ? "info" : "neutral"}>{label(c.status)}</Badge>
                  <Badge>Circle only</Badge>
                  {isDummy(c.id) && <DummyBadge />}
                </div>
                <div className="col tight">
                  <h2>{c.title}</h2>
                  <p className="muted small">{[c.circles.join(", "), [c.city, c.area].filter(Boolean).join(", "), c.deliverables, pay(c), c.deadline ? `Apply by ${day(c.deadline)}` : ""].filter(Boolean).join(" · ")}</p>
                </div>
                {(!!c.applicants || !!c.filled) && <p>{[c.applicants ? `${c.applicants} applied` : "", c.filled ? `${c.filled}${c.spots ? ` of ${c.spots}` : ""} spots filled` : ""].filter(Boolean).join(" · ")}</p>}
                <div className="row">
                  {c.status === "draft" && <button type="button" className="btn btn-soft btn-sm" onClick={() => act(c.id, "publish")}>Publish in Circle</button>}
                  {c.status === "published" && <button type="button" className="btn btn-secondary btn-sm" onClick={() => act(c.id, "pause")}>Pause</button>}
                  {c.status === "paused" && <button type="button" className="btn btn-soft btn-sm" onClick={() => act(c.id, "resume")}>Resume</button>}
                  {c.status !== "draft" && <Link className="btn btn-secondary btn-sm" href={`/campaigns/${c.id}`}>Open campaign</Link>}
                  {(c.status === "published" || c.status === "paused") && <Confirm variant="ghost" danger trigger="Close" label={`Close ${c.title}`} title={`Close ${c.title}?`} onConfirm={() => act(c.id, "close")}>No one else can apply. Waiting applications are marked Closed.</Confirm>}
                </div>
              </article>
            ))}
          </div>
        </>}
      </div>
    </PrGuard>
  );
}
