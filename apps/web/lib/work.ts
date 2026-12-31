export type Work = { postBy?: string | null; payBy?: string | null; id: string; status: string; quotePaise: number; termsAcceptedAt?: string | null; postedAt?: string | null; verifiedAt?: string | null; campaignTitle: string; creatorName: string; latest: { id: string; url: string; status: string; note: string | null; liveUrl: string | null; liveAt?: string | null } | null };

export function workLabel(w: Work) {
  if (w.status === "Paid") return "Paid";
  if (w.verifiedAt) return "Verified";
  if (w.postedAt || w.latest?.liveUrl) return "Posted";
  if (w.status === "Approved") return "Draft approved";
  if (w.latest?.status === "changes_requested") return "Changes requested";
  return w.status === "Content Submitted" ? "Terms accepted" : "Selected";
}

/** "Payment due by 5 Jan", or that the day has passed. Days are counted in India. */
export function payNote(payBy: string) {
  const day = new Date(payBy).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return today > payBy ? `Payment was due by ${day} and is not marked as paid.` : `Payment due by ${day}.`;
}

/** When the post is due, until its live link is saved. Days are counted in India. */
export function postNote(w: Work) {
  if (!w.postBy || w.latest?.liveUrl) return "";
  const day = new Date(w.postBy).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return today > w.postBy ? `Post was due by ${day} and no live link is saved.` : `Post by ${day}.`;
}
