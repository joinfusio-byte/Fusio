// Pure helpers that turn a work-status View into what the Thread and the cards say.
// The status rules themselves stay in lib/work-status.ts.
import type { View } from "../../lib/work-status";

export const EXITS = ["Rejected", "Withdrawn", "Closed", "Cancelled"] as const;
export const isExit = (status: string) => (EXITS as readonly string[]).includes(status);

/**
 * Where the collaboration stands on the shared 8-step thread
 * (1 Posted, 2 Applied, 3 Selected, 4 Terms accepted, 5 Draft approved, 6 Posted live, 7 Verified, 8 Paid).
 * lib/work-status counts from Applied = 0, and Shortlisted still sits on Applied.
 */
export function threadOf(v: View): { at: number; ended: boolean; word: string } {
  if (isExit(v.a.status)) return { at: 2, ended: true, word: v.a.status };
  return { at: Math.min(8, Math.max(2, v.step + 1)), ended: false, word: v.word };
}

/** One sentence: who acts next. */
export function whoActs(v: View): string {
  if (isExit(v.a.status)) return "Thread ended";
  if (v.group === "action") return "Your turn";
  if (v.group === "past") return "Finished";
  return `With ${v.a.agencyName}`;
}

export type BadgeTone = "paid" | "barter" | "warning" | "danger" | "neutral";
/** Status word to badge tone, as in docs/04 "Status to badge". */
export function toneOf(v: View): BadgeTone {
  if (v.a.status === "Rejected" || v.a.status === "Cancelled") return "danger";
  if (isExit(v.a.status)) return "neutral";
  if (v.tone === "amber") return "warning";
  if (v.tone === "green") return "paid";
  return "barter";
}

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
