// The eight steps every screen shows, in the brief's exact words. Internal
// statuses stay as they are; this one function maps facts to the step so
// creator, brand, agency and PR screens never disagree.
export const STEP_LABELS = ["Applied", "Shortlisted", "Selected", "Terms accepted", "Draft approved", "Posted", "Verified", "Paid"] as const;
export const EXIT_LABELS = ["Rejected", "Withdrawn", "Closed", "Cancelled"] as const;

export type StepFacts = {
  status: string;
  termsAcceptedAt?: string | Date | null;
  postedAt?: string | Date | null;
  verifiedAt?: string | Date | null;
  paidAt?: string | Date | null;
  deliverableStatus?: string | null;
  liveAt?: string | Date | null;
  liveUrl?: string | null;
};
export type Step = { kind: "step"; step: number; label: (typeof STEP_LABELS)[number] } | { kind: "exit"; step: 0; label: string };

export function deriveStep(f: StepFacts): Step {
  if ((EXIT_LABELS as readonly string[]).includes(f.status)) return { kind: "exit", step: 0, label: f.status };
  const step =
    f.status === "Paid" || f.paidAt ? 8
    : f.verifiedAt ? 7
    : f.postedAt || f.liveAt || f.liveUrl ? 6
    : f.status === "Approved" || f.deliverableStatus === "approved" ? 5
    : f.status === "Content Submitted" || f.termsAcceptedAt && f.status === "Selected" ? 4
    : f.status === "Selected" ? 3
    : f.status === "Shortlisted" ? 2
    : 1;
  return { kind: "step", step, label: STEP_LABELS[step - 1]! };
}
