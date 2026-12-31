"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle, Clock } from "@fusio/ui";
import { api } from "../../lib/api";

type Org = { kind?: string; name?: string; category?: string; about?: string; website?: string; approvalStatus?: string; rejectionReason?: string | null; panLast4?: string | null; proofUploaded?: boolean };

/** Shown on every business page until the organisation is approved, with what is still missing. */
export function ApprovalBanner() {
  const [org, setOrg] = useState<Org | null>(null);
  useEffect(() => {
    api<{ agencies: Org[] }>("agency", "/me").then((me) => setOrg(me.agencies[0] ?? null), () => setOrg(null));
  }, []);
  if (!org || org.approvalStatus === "approved") return null;
  const who = org.kind === "brand" ? "brand" : org.kind === "agency" ? "agency" : "business";
  const steps: [string, boolean][] = [
    [`${who[0]!.toUpperCase()}${who.slice(1)} profile added`, !!(org.name && org.about)],
    ["Category chosen", !!org.category],
    ["PAN added", !!org.panLast4],
    ["Business proof uploaded", !!org.proofUploaded],
  ];
  const left = steps.filter(([, done]) => !done).length;
  const rejected = org.approvalStatus === "rejected";
  return (
    <section className={rejected ? "msg err" : "msg"} role={rejected ? "alert" : "status"} aria-label="Approval checklist">
      <p><b>{rejected ? "Approval was not given" : "Approval pending"}</b>{rejected && org.rejectionReason ? `: ${org.rejectionReason}` : ""}. You can browse and save campaign drafts now; publishing unlocks after approval.{left ? ` ${left} step${left === 1 ? "" : "s"} still to finish:` : " Everything is in — the team will check and approve."}</p>
      <ul>
        {steps.map(([label, done]) => (
          <li key={label}>{done ? <CheckCircle size={16} aria-hidden /> : <Clock size={16} aria-hidden />} {label} — {done ? "done" : "to do"}</li>
        ))}
      </ul>
      {left > 0 && <Link className="btn btn-outline btn-sm" href="/agency/me">Finish your {who} profile</Link>}
    </section>
  );
}
