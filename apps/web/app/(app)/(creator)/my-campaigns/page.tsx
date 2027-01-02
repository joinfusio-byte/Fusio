"use client";
import Link from "next/link";
import { useState } from "react";
import { Alert, ButtonLink, CheckCircle, ConfirmDialog, EmptyState } from "@fusio/ui";
import { inr } from "../../../../lib/api";
import { Pending } from "../../load";
import { Review } from "../../review";
import { actionFirst, earned, money, payment, shortDay, views, type View } from "../../../../lib/work-status";
import { Facts, Group, send, useHub, WorkCard, WorkPage, WorkSkeleton } from "../../../../features/work/ui";

export default function MyCampaigns() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useHub();
  if (!data) return error ? <Pending error={error} retry={reload} /> : <WorkSkeleton title="My campaigns" />;
  const all = views(data.apps, data.work);
  const action = actionFirst(all);
  const waiting = all.filter((v) => v.group === "waiting");
  const past = all.filter((v) => v.group === "past");
  const total = earned(data.apps);
  const next = action.find((v) => v.due !== "9999");

  const run = (path: string, method: string, body?: unknown) => { setFailed(""); send(path, method, body).then(reload, (x: Error) => setFailed(x.message)); };
  const withdraw = (id: string) => run(`/applications/${id}/withdraw`, "POST");
  const cancel = (id: string) => run(`/applications/${id}/status`, "PATCH", { status: "Cancelled", reason: "Creator cancelled barter work" });

  const card = (v: View, first: boolean) => {
    const { a } = v;
    const slug = data.slugs.get(a.campaignId);
    const [pay, paySub] = payment(v);
    return (
      <WorkCard key={a.id} v={v} slug={slug} pill={v.pill} {...money(a)}>
        <Facts items={[["What to do", v.todo, v.todoSub], ["By when", v.when, v.whenSub], [a.quotePaise && a.status !== "Paid" ? "Payment terms" : "Payment", pay, paySub]]} />
        {a.agencyPhone && <p className="small muted">{a.agencyName} contact: {a.agencyPhone}</p>}
        <div className="wk-actions">
          <div className="wk-quiet">
            {slug && <ButtonLink href={`/campaigns/${slug}`} variant="ghost" size="sm">View campaign</ButtonLink>}
            {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog danger trigger="Withdraw application" title="Withdraw this application?" onConfirm={() => withdraw(a.id)}>You can apply again while the campaign is open.</ConfirmDialog>}
            {!a.quotePaise && (a.status === "Selected" || a.status === "Content Submitted") && <ConfirmDialog danger trigger="Cancel this work" title="Cancel this barter work?" onConfirm={() => cancel(a.id)}>Use this if you did not receive what was offered, or cannot do the work. This cannot be undone.</ConfirmDialog>}
          </div>
          {v.cta && <Link className={`btn wk-end ${first ? "btn-primary" : "btn-secondary"}`} href={`/deliverables#item-${a.id}`}>{v.cta}</Link>}
        </div>
      </WorkCard>
    );
  };

  const answer = `${action.length ? `${action.length} ${action.length === 1 ? "campaign needs" : "campaigns need"} your action.` : "Nothing needs your action."}${waiting.length ? ` ${waiting.length} waiting on others.` : ""}${next ? ` Next due ${next.when}.` : ""}`;

  return (
    <WorkPage title="My campaigns" data={data} answer={answer}>
      {failed && <Alert tone="danger" title={failed} />}
      {!all.length && <EmptyState title="No campaigns yet" action={<ButtonLink href="/home">Browse campaigns</ButtonLink>}>Your first application will live here: status, next step and payment in one glance.</EmptyState>}
      {!action.length && waiting.length > 0 && <div className="alert al-ok" role="status"><CheckCircle weight="fill" aria-hidden /><div><b>All caught up.</b><span>Nothing needs your action right now.</span></div></div>}
      {action.length > 0 && <Group id="action" title="Needs your action" note="Soonest date first.">{action.map((v, i) => card(v, i === 0))}</Group>}
      {waiting.length > 0 && <Group id="waiting" title="Waiting" note="Nothing to do. You will be notified.">{waiting.map((v) => card(v, false))}</Group>}
      {past.length > 0 && <Group id="past" title="Past" note={total ? `${inr(total)} marked paid by agencies.` : undefined}>{past.map((v) => {
        const { a } = v;
        const slug = data.slugs.get(a.campaignId);
        const done = a.status === "Paid" || (a.status === "Approved" && !a.quotePaise);
        return (
          <WorkCard key={a.id} v={v} slug={slug} {...money(a)} pill={a.status === "Paid" && a.paidAt ? { text: `Paid ${shortDay(a.paidAt)}`, tone: "green" } : undefined}>
            {done && <details><summary>{a.reviewed ? "Reviews" : `Rate ${a.agencyName}`}</summary><Review side="creator" applicationId={a.id} about={a.agencyName} review={a} onSaved={reload} /></details>}
          </WorkCard>
        );
      })}</Group>}
    </WorkPage>
  );
}
