"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, DummyBadge, Thread, type BadgeTone } from "@fusio/ui";
import { inr } from "../../lib/api";
import { isDummy } from "../../lib/dummy";
import type { Row } from "./data";
import "./biz.css";

/** One campaign card for Brand and Agency. Agency adds the brand name and budget;
 *  a brand never sees finance or margin here. Zero counts are left out. */
export const statusLabel = (c: Row) => c.removed ? "Removed by Fusio"
  : c.status === "published" ? "Live" : c.status[0]?.toUpperCase() + c.status.slice(1);
export const statusTone = (c: Row): BadgeTone => c.removed ? "danger"
  : c.status === "published" ? "paid" : c.status === "paused" ? "warning" : "neutral";
/** Whose turn it is, always visible. */
export const whoseTurn = (c: Row) => c.removed ? "Closed by Fusio"
  : c.status === "draft" ? "Your turn: finish the brief"
  : c.waiting ? "Your turn: review applicants"
  : c.toReview ? "Your turn: check content"
  : c.toPay ? "Your turn: record payment"
  : c.status === "published" ? "Waiting for creators"
  : c.status === "paused" ? "Paused by you" : "No action needed";
export const needsAction = (c: Row) => !c.removed && (c.status === "draft" || c.waiting > 0 || c.toReview > 0 || c.toPay > 0);
const day = (d?: string) => d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
export const payText = (c: Row) => c.payType === "barter" ? `Barter${c.barter ? `: ${c.barter}` : ""}`
  : c.minPaise != null && c.maxPaise != null ? (c.minPaise === c.maxPaise ? inr(c.minPaise) : `${inr(c.minPaise)} to ${inr(c.maxPaise)}`) : "";
/** Where the campaign as a whole stands on the 8 steps: the earliest step still waiting on you. */
export const campaignStep = (c: Row) => c.status === "draft" ? 1 : c.waiting ? 2 : c.toReview ? 5 : c.toPay ? 8 : c.filled ? 4 : 2;
export const nextAction = (c: Row) => c.status === "draft" ? { href: `/agency/new?edit=${c.id}`, label: "Finish brief" }
  : c.toReview || c.toPay ? { href: "/agency/deliverables", label: c.toReview ? "Check content" : "Record payment" }
  : { href: "/agency/applicants", label: "Review applicants" };
export const openApplicants = (id: string) => sessionStorage.setItem("agency-campaign", id);

export function PipelineCard({ c, agency, children, tools }: { c: Row; agency: boolean; children?: ReactNode; tools?: ReactNode }) {
  const counts: [string, number][] = ([
    ["applied", c.applied ?? 0], ["shortlisted", c.shortlisted ?? 0], ["to review", c.toReview], ["to pay", c.toPay],
  ] as [string, number][]).filter(([, n]) => n > 0);
  const place = [c.area, c.city].filter(Boolean).join(", ");
  const action = nextAction(c);
  const ended = !!c.removed || c.status === "closed";
  return (
    <article className="card biz-camp">
      <div className="row between biz-camp-top">
        <div className="row">
          <Badge tone={statusTone(c)}>{statusLabel(c)}</Badge>
          {c.prOn && <Badge tone="barter">PR on</Badge>}
          {isDummy(c.id) && <DummyBadge />}
        </div>
        {agency && <Badge tone="brand">{c.brandName ?? "Own campaign"}</Badge>}
      </div>
      <div className="col tight">
        <h3>{c.title}</h3>
        <p className="small muted">{[place, c.deliverables, c.deadline ? `Apply by ${day(c.deadline)}` : "", c.postBy ? `Go live ${day(c.postBy)}` : ""].filter(Boolean).join(" · ")}</p>
      </div>
      {payText(c) && <p className="biz-camp-pay"><span className="money">{payText(c)}</span>{c.spots > 0 && <span className="small muted">{c.filled} of {c.spots} spots filled</span>}</p>}
      <Thread at={campaignStep(c)} ended={ended} label={<b>{whoseTurn(c)}</b>} note={counts.length ? counts.map(([k, n]) => `${n} ${k}`).join(" · ") : undefined} />
      {agency && c.brandBudgetPaise != null && <p className="small muted">Brand budget {inr(c.brandBudgetPaise)}. Only your agency sees this.</p>}
      {(!ended || tools) && (
        <div className="row biz-camp-actions">
          {!ended && <Link className="btn btn-primary btn-sm" href={action.href} onClick={() => { if (action.href === "/agency/applicants") openApplicants(c.id); }}>{action.label}</Link>}
          {tools}
        </div>
      )}
      {children}
    </article>
  );
}

/** Needs action first, then live, then the rest. Same order for both roles. */
export const pipelineOrder = (rows: Row[]) => [...rows].sort((a, b) =>
  Number(needsAction(b)) - Number(needsAction(a))
  || Number(b.status === "published") - Number(a.status === "published")
  || (a.deadline ?? "").localeCompare(b.deadline ?? ""));
