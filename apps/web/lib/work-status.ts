// One place decides each campaign's status, next step and date, so all four screens agree.
import { deriveStep } from "@fusio/types/steps";
import { inr, type Application, type ApiCampaign } from "./api";
import type { Work } from "./work";

// The extra fields are optional, so the screens still work while an older API is deployed.
export type Mine = Application & { area?: string; deadline?: string; postBy?: string | null; submitBy?: string | null; payWithinDays?: number | null; barter?: string; paidAt?: string | null; agencyPhone?: string };
export type Notice = { id: string; kind: string; readAt: string | null; campaignTitle: string; campaignId: string; createdAt?: string; agencyName?: string };
export type Tone = "green" | "amber" | "accent" | "grey" | "red";
export type Pill = { text: string; tone: Tone };
export type View = {
  a: Mine; w?: Work; group: "action" | "waiting" | "past"; word: string; tone: Tone; step: number;
  todo: string; todoSub: string; when: string; whenSub: string; pill?: Pill; cta?: string; due: string; rank: number;
};

const todayIst = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const daysTo = (day: string) => Math.round((Date.parse(day.slice(0, 10)) - Date.parse(todayIst())) / 86_400_000);
const format = (day: string, options: Intl.DateTimeFormatOptions) => new Date(day).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
export const shortDay = (day: string) => format(day, { day: "numeric", month: "short" });
export const longDay = (day: string) => format(day, { weekday: "short", day: "numeric", month: "short" });

/** "Due today", "Due tomorrow", "Due Sat" or "Due 12 Jan". */
function pill(verb: string, day: string): Pill {
  const n = daysTo(day);
  if (n < 0) return { text: "Date passed", tone: "red" };
  const when = n === 0 ? "today" : n === 1 ? "tomorrow" : n < 7 ? format(day, { weekday: "short" }) : shortDay(day);
  return { text: `${verb} ${when}`, tone: n <= 1 ? "amber" : "accent" };
}

export function view(a: Mine, w?: Work): View {
  // Shared eight-step derivation; the switch below adds next-action wording.
  void deriveStep({ status: a.status, termsAcceptedAt: a.termsAcceptedAt, postedAt: a.postedAt ?? w?.postedAt, verifiedAt: a.verifiedAt ?? w?.verifiedAt, paidAt: a.paidAt, deliverableStatus: w?.latest?.status, liveUrl: w?.latest?.liveUrl });
  const base = { a, w, todo: "Nothing to do", todoSub: "", when: "No date set", whenSub: "", due: "9999", rank: 9 };
  const post = a.postBy ?? w?.postBy;
  const byPost = post ? { when: longDay(post), whenSub: daysTo(post) < 0 ? "post date passed" : "post by", pill: pill("Post by", post), due: post } : {};
  // Before approval the submit-by date leads, when the campaign has one.
  const bySubmit = a.submitBy ? { when: longDay(a.submitBy), whenSub: daysTo(a.submitBy) < 0 ? "submit date passed" : "submit by", pill: pill("Due", a.submitBy), due: a.submitBy } : byPost;
  const closing = a.deadline ? { when: longDay(a.deadline), whenSub: daysTo(a.deadline) < 0 ? "applications closed" : "applications close" } : {};
  switch (a.status) {
    case "Applied": return { ...base, ...closing, group: "waiting", word: "Applied", tone: "accent", step: 0, todoSub: "Wait for shortlist" };
    case "Shortlisted": return { ...base, ...closing, group: "waiting", word: "Shortlisted", tone: "accent", step: 1, todoSub: "Wait for selection" };
    case "Selected": return { ...base, ...bySubmit, group: "action", word: a.termsAcceptedAt ? "Terms accepted" : "Selected", tone: "green", step: a.termsAcceptedAt ? 3 : 2, todo: "Submit content", todoSub: "Send your link", cta: "Submit content", rank: 2 };
    case "Content Submitted":
      return w?.latest?.status === "changes_requested"
        ? { ...base, ...bySubmit, group: "action", word: "Changes requested", tone: "amber", step: 3, todo: "Re-submit content", todoSub: "See their note", cta: "Re-submit content", rank: 0 }
        : { ...base, group: "waiting", word: "Terms accepted", tone: "accent", step: 3, todoSub: "Draft sent, wait for approval", when: "-" };
    case "Approved": {
      const posted = !!(a.postedAt ?? w?.postedAt ?? w?.latest?.liveUrl);
      const verified = !!(a.verifiedAt ?? w?.verifiedAt);
      if (verified) return a.quotePaise
        ? { ...base, group: "waiting", word: "Verified", tone: "green", step: 6, todoSub: "Wait for payment", ...(w?.payBy ? { when: longDay(w.payBy), whenSub: daysTo(w.payBy) < 0 ? "not marked paid" : "payment due" } : { when: "-" }) }
        : { ...base, group: "past", word: "Verified", tone: "green", step: 6 };
      if (posted) return { ...base, group: "waiting", word: "Posted", tone: "green", step: 5, todoSub: "Wait for verification", when: "-" };
      if (!w?.latest?.liveUrl) return { ...base, ...byPost, group: "action", word: "Draft approved", tone: "green", step: 4, todo: "Post content", todoSub: "Then add the live link", cta: "Add live link", rank: 1 };
      return { ...base, group: "waiting", word: "Posted", tone: "green", step: 5, todoSub: "Wait for verification", when: "-" };
    }
    case "Paid": return { ...base, group: "past", word: "Paid", tone: "green", step: 7 };
    case "Rejected": return { ...base, group: "past", word: "Rejected", tone: "red", step: 0, todoSub: a.exitReason ?? "" };
    default: return { ...base, group: "past", word: a.status, tone: "grey", step: 0, todoSub: a.exitReason ?? "" };
  }
}

export function views(apps: Mine[], work: Work[]) {
  const byId = new Map(work.map((w) => [w.id, w]));
  return apps.map((a) => view(a, byId.get(a.id)));
}
/** Soonest date first; without a date, changes come before posting, then submitting. */
export const actionFirst = (list: View[]) => list.filter((v) => v.group === "action").sort((x, y) => x.due.localeCompare(y.due) || x.rank - y.rank);

export function money(a: Mine) {
  return a.quotePaise ? { amount: inr(a.quotePaise), label: a.barter ? "Your quote + barter" : "Your quote" } : { amount: "Barter", label: a.barter || "no cash" };
}
export function payment(v: View): [string, string] {
  const { a, w } = v;
  if (!a.quotePaise) return ["Barter", a.barter || "no cash"];
  if (a.status === "Paid") return ["Paid", a.paidAt ? `marked ${shortDay(a.paidAt)}` : ""];
  if (w?.payBy) return [`By ${shortDay(w.payBy)}`, daysTo(w.payBy) < 0 ? "not marked paid" : ""];
  if (a.payWithinDays == null) return ["Not stated", ""];
  return a.payWithinDays === 0 ? ["On approval", ""] : [`Within ${a.payWithinDays} days`, "after approval"];
}
/** Paid work only, as marked by the agency. */
export const earned = (apps: Mine[]) => apps.filter((a) => a.status === "Paid").reduce((sum, a) => sum + a.quotePaise, 0);

export const byClosing = (list: ApiCampaign[]) => [...list].sort((x, y) => x.deadline.localeCompare(y.deadline));
export const closingText = (day: string) => {
  const n = daysTo(day);
  return n <= 0 ? "Closes today" : n === 1 ? "1 day left" : `${n} days left`;
};

export function sentence(n: Notice): [string, string] {
  const who = n.agencyName ?? "The agency", title = n.campaignTitle;
  switch (n.kind) {
    case "pr.invited": return ["You are invited to apply", `to ${title} by ${who}.`];
    case "pr.sent": return ["Shortlist sent", `for ${title}.`];
    case "pr.reviewed": return ["Your shortlist was reviewed", `for ${title}.`];
    case "community.reply": return ["New reply", `to your post in ${title}.`];
    case "community.announcement": return ["New announcement", `in ${title}.`];
    case "campaign.removed": return [title, "was removed by Fusio."];
    case "deliverable.changes_requested": return [`${who} asked for changes`, `on ${title}.`];
    case "application.Selected": return ["You were selected", `for ${title} by ${who}.`];
    case "application.Shortlisted": return ["You were shortlisted", `for ${title} by ${who}.`];
    case "application.Approved": return [`${who} approved your draft`, `for ${title}.`];
    case "application.Posted": return [`${who} marked your work posted`, `for ${title}.`];
    case "application.Verified": return [`${who} verified your post`, `for ${title}.`];
    case "application.Paid": return [`${who} marked you as paid`, `for ${title}.`];
    case "application.Rejected": return [`${who} did not select you`, `for ${title}.`];
    default: return [`${title}:`, `${n.kind.replace("application.", "")}.`];
  }
}
export function target(n: Notice): [string, string] {
  if (n.kind === "pr.invited") return [`/campaigns/${n.campaignId}`, "View campaign"];
  if (n.kind === "pr.sent") return [`/agency/pr/${n.campaignId}`, "Review shortlist"];
  if (n.kind === "pr.reviewed") return [`/pr/${n.campaignId}`, "Open sheet"];
  if (n.kind.startsWith("community.")) return [`/communities/${n.campaignId}`, "Open community"];
  if (["campaign.removed", "application.Selected", "application.Approved", "deliverable.changes_requested"].includes(n.kind)) return ["/deliverables", "Open Deliverables"];
  return ["/my-campaigns", "Open My Campaigns"];
}
export function ago(at: string) {
  const minutes = Math.floor((Date.now() - Date.parse(at)) / 60_000);
  const days = -daysTo(new Date(at).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (days === 0) return `${Math.floor(minutes / 60)}h ago`;
  return days === 1 ? "Yesterday" : new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}
