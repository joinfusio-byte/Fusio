export type Work = { id: string; status: string; quotePaise: number; campaignTitle: string; creatorName: string; latest: { id: string; url: string; status: string; note: string | null } | null };

export function workLabel(w: Work) {
  if (w.status === "Paid") return "Paid";
  if (w.status === "Approved") return w.quotePaise ? "Approved, payment pending" : "Approved, complete";
  if (w.latest?.status === "changes_requested") return "Changes requested";
  return w.status === "Content Submitted" ? "Waiting for review" : "Not submitted";
}
