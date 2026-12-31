"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

type Org = { approvalStatus?: string; rejectionReason?: string | null };

/** Shown on every business page until the organisation is approved. */
export function ApprovalBanner() {
  const [org, setOrg] = useState<Org | null>(null);
  useEffect(() => {
    api<{ agencies: Org[] }>("agency", "/me").then((me) => setOrg(me.agencies[0] ?? null), () => setOrg(null));
  }, []);
  if (!org || org.approvalStatus === "approved") return null;
  if (org.approvalStatus === "rejected") {
    return <p role="alert" className="msg err">Approval was not given{org.rejectionReason ? `: ${org.rejectionReason}` : ""}. Update your profile and proof, and the team will check again. You can browse, but posting stays locked.</p>;
  }
  return <p role="status" className="msg">Approval pending — you can browse, posting unlocks after approval.</p>;
}
