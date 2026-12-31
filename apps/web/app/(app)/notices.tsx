"use client";
import Link from "next/link";
import { useCallback } from "react";
import { EmptyState } from "@fusio/ui";
import { api, apiAll, useLoad } from "../../lib/api";
import { Icon } from "./glyph";
import { Pending } from "./load";
import { PushToggle } from "./push-toggle";

type Notice = { id: string; kind: string; readAt: string | null; campaignTitle: string; creatorName: string | null; campaignId: string };

function describe(n: Notice, side: "creator" | "agency") {
  if (n.kind === "community.reply") return `${n.campaignTitle}: new reply to your post`;
  if (n.kind === "community.announcement") return `${n.campaignTitle}: new announcement`;
  if (n.kind === "campaign.removed") return `${n.campaignTitle} was removed by Fusio`;
  if (n.kind === "pr.invited") return `${n.campaignTitle}: you are invited to apply`;
  if (n.kind === "pr.sent") return `${n.campaignTitle}: shortlist sent for approval`;
  if (n.kind === "pr.reviewed") return `${n.campaignTitle}: your shortlist was reviewed`;
  const status = n.kind.replace("application.", "");
  if (status === "Content Submitted" && side === "agency") return `${n.creatorName} submitted content for ${n.campaignTitle}`;
  if (n.kind === "deliverable.live") return `${n.creatorName} posted their content for ${n.campaignTitle}`;
  if (n.kind === "deliverable.changes_requested") return `${n.campaignTitle}: changes requested`;
  if (side === "agency") return `${n.creatorName} ${status === "Withdrawn" ? "withdrew from" : "applied to"} ${n.campaignTitle}`;
  return status === "Selected" ? `You were selected for ${n.campaignTitle}` : `${n.campaignTitle}: ${status}`;
}

export function Notices({ side }: { side: "creator" | "agency" }) {
  const load = useCallback(() => apiAll<Notice>(side, "/me/notifications"), [side]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const href = (n: Notice) => n.kind === "pr.invited" ? `/campaigns/${n.campaignId}` : n.kind === "pr.sent" ? `/agency/pr/${n.campaignId}` : n.kind === "pr.reviewed" ? `/pr/${n.campaignId}` : n.kind === "campaign.removed" ? (side === "agency" ? "/agency" : "/deliverables") : n.kind.startsWith("community.") ? (side === "agency" ? "/agency/community" : `/communities/${n.campaignId}`) : side === "agency" ? (n.kind === "application.Content Submitted" || n.kind === "deliverable.live" ? "/agency/deliverables" : "/agency/applicants") : n.kind === "application.Selected" || n.kind === "deliverable.changes_requested" ? "/deliverables" : "/my-campaigns";
  return (<>
    <h1>Notifications</h1>
    <PushToggle side={side} />
    {!data.items.length && <EmptyState title="No notifications yet"><p>{side === "agency" ? "Applicants, content and payments that need your answer will appear here." : "Selections, changes and payments will appear here."}</p><Link className="btn btn-primary" href={side === "agency" ? "/agency" : "/home"}>{side === "agency" ? "Open dashboard" : "Browse campaigns"}</Link></EmptyState>}
    {data.items.some((n) => !n.readAt) && <button type="button" className="btn btn-outline" onClick={() => void api(side, "/me/notifications/read", "POST").then(() => { dispatchEvent(new Event("notices-read")); return reload(); })}>Mark all as read</button>}
    {data.items.map((n) => <Link key={n.id} href={href(n)} className={`notif${n.readAt ? "" : " unread"}`}><span className="ic av-a"><Icon name="check" /></span><span className="flex-1">{describe(n, side)}</span>{!n.readAt && <span className="badge b-applied">New</span>}</Link>)}
  </>);
}
