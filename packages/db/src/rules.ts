// Permission and status rules (docs/PHASE-0-PLAN.md sections 6 and 7). The API will call these.
export type Status = "Applied" | "Shortlisted" | "Selected" | "Content Submitted" | "Approved" | "Paid" | "Rejected" | "Withdrawn" | "Closed" | "Cancelled";
export type Actor = "creator" | "agency" | "system";
export type AgencyRole = "owner" | "admin" | "member" | "viewer";

const moves: Partial<Record<Status, Partial<Record<Status, Actor[]>>>> = {
  Applied: { Shortlisted: ["agency"], Rejected: ["agency"], Withdrawn: ["creator"], Closed: ["system"] },
  Shortlisted: { Selected: ["agency"], Rejected: ["agency"], Withdrawn: ["creator"], Closed: ["system"] },
  Selected: { "Content Submitted": ["creator"], Cancelled: ["creator", "agency"] },
  "Content Submitted": { Approved: ["agency"], Cancelled: ["creator", "agency"] },
  Approved: { Paid: ["agency"] },
};
export const canMove = (from: Status, to: Status, actor: Actor) => moves[from]?.[to]?.includes(actor) ?? false;

export function agencyCan(role: AgencyRole, to: Status) {
  if (to === "Shortlisted") return role !== "viewer";
  return (to === "Selected" || to === "Rejected" || to === "Approved" || to === "Paid" || to === "Cancelled") && (role === "owner" || role === "admin");
}
