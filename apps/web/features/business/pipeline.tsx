"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { inr } from "../../lib/api";
import type { Row } from "./data";

/** One campaign/pipeline card for Brand and Agency (design: combine).
 *  Agency adds the brand name + budget; a brand never sees finance/margin here.
 *  Zero counts are omitted, never shown as empty proof. */
export const statusLabel = (c: Row) => c.removed ? "Removed by Fusio"
  : c.status === "published" ? "Live" : c.status[0]?.toUpperCase() + c.status.slice(1);
export const statusTone = (c: Row) => c.removed || c.status === "closed" ? "blush"
  : c.status === "published" ? "sage" : c.status === "draft" ? "gold" : "";
/** Whose turn it is, always visible — never buried in a dropdown. */
export const whoseTurn = (c: Row) => c.removed ? "Closed by Fusio"
  : c.status === "draft" ? "Your turn — finish the brief"
  : c.waiting ? "Your turn — review applicants"
  : c.toReview ? "Your turn — check content"
  : c.toPay ? "Your turn — record payment"
  : c.status === "published" ? "Waiting for creators"
  : c.status === "paused" ? "Paused by you" : "No action needed";
export const needsAction = (c: Row) => !c.removed && (c.status === "draft" || c.waiting > 0 || c.toReview > 0 || c.toPay > 0);
const day = (d?: string) => d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
export const payText = (c: Row) => c.payType === "barter" ? `Barter${c.barter ? ` — ${c.barter}` : ""}`
  : c.minPaise != null && c.maxPaise != null ? (c.minPaise === c.maxPaise ? inr(c.minPaise) : `${inr(c.minPaise)}–${inr(c.maxPaise)}`) : "";

export function PipelineCard({ c, agency, children }: { c: Row; agency: boolean; children?: ReactNode }) {
  const counts = [
    c.applied ? `${c.applied} applied` : "",
    c.shortlisted ? `${c.shortlisted} shortlisted` : "",
    c.filled ? `${c.filled} of ${c.spots} spots filled` : "",
    c.toReview ? `${c.toReview} to review` : "",
    c.toPay ? `${c.toPay} to pay` : "",
  ].filter(Boolean);
  const meta = [
    agency ? (c.brandName ?? "Own campaign") : "",
    [c.city, c.area].filter(Boolean).join(", "),
    c.deliverables,
    payText(c),
    c.deadline ? `Apply by ${day(c.deadline)}` : "",
    c.postBy ? `Go-live ${day(c.postBy)}` : "",
  ].filter(Boolean);
  const action = c.status === "draft" ? { href: `/agency/new?edit=${c.id}`, label: "Finish brief" }
    : c.toReview || c.toPay ? { href: "/agency/deliverables", label: c.toReview ? "Check content" : "Record payment" }
    : { href: "/agency/applicants", label: "Review applicants" };
  return (
    <article className="bz-card bz-pipe">
      <div className="bz-pipe-head">
        <span className={`bz-pill ${statusTone(c)}`}>{statusLabel(c)}</span>
        {c.prOn && <span className="bz-pill">PR on</span>}
        <span className="bz-turn">{whoseTurn(c)}</span>
      </div>
      <h3>{c.title}</h3>
      {meta.length > 0 && <p className="muted small">{meta.join(" · ")}</p>}
      {counts.length > 0 && <p>{counts.join(" · ")}</p>}
      {agency && c.brandBudgetPaise != null && <p className="muted small">Brand budget {inr(c.brandBudgetPaise)} — agency only, creators never see it.</p>}
      {!c.removed && c.status !== "closed" && (
        <Link className="btn btn-primary btn-sm" href={action.href}
          onClick={() => { if (action.href === "/agency/applicants") sessionStorage.setItem("agency-campaign", c.id); }}>{action.label}</Link>
      )}
      {children}
    </article>
  );
}

/** Needs-action first, then live, then the rest — same order for both roles. */
export const pipelineOrder = (rows: Row[]) => [...rows].sort((a, b) =>
  Number(needsAction(b)) - Number(needsAction(a))
  || Number(b.status === "published") - Number(a.status === "published")
  || (a.deadline ?? "").localeCompare(b.deadline ?? ""));
