"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@fusio/ui";
import { inr } from "../../../../lib/api";
import { Icon } from "../../glyph";
import { Pending } from "../../load";
import { Review } from "../../review";
import { actionFirst, earned, money, payment, views, type View } from "../../../../lib/work-status";
import { Empty, Facts, Group, Head, send, Shell, Stepper, Title, useHub, type Chip } from "../../../../features/work/ui";

export default function MyCampaigns() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useHub();
  if (!data) return <Pending error={error} retry={reload} />;
  const all = views(data.apps, data.work);
  const action = actionFirst(all);
  const waiting = all.filter((v) => v.group === "waiting");
  const past = all.filter((v) => v.group === "past");
  const total = earned(data.apps);
  const next = action.find((v) => v.due !== "9999");

  const run = (path: string, method: string, body?: unknown) => { setFailed(""); send(path, method, body).then(reload, (x: Error) => setFailed(x.message)); };
  const withdraw = (id: string) => run(`/applications/${id}/withdraw`, "POST");
  const cancel = (id: string) => run(`/applications/${id}/status`, "PATCH", { status: "Cancelled", reason: "Creator cancelled barter work" });

  const card = (v: View, wide: boolean) => {
    const { a } = v;
    const slug = data.slugs.get(a.campaignId);
    const [pay, paySub] = payment(v);
    return (
      <article key={a.id} id={`item-${a.id}`} className={`p6-card${v.tone === "amber" ? " p6-attention" : ""}${v.group === "waiting" ? " p6-calm" : ""}${wide ? " p6-wide" : ""}`}>
        <Head word={v.word} tone={v.tone} pill={v.pill} />
        <Title name={a.agencyName} title={a.campaignTitle} area={a.area} {...money(a)} />
        <Facts items={[["What to do", v.todo, v.todoSub], ["By when", v.when, v.whenSub], [a.quotePaise && a.status !== "Paid" ? "Payment terms" : "Payment", pay, paySub]]} />
        <Stepper v={v} />
        {a.agencyPhone && <p className="muted small">{a.agencyName} contact: {a.agencyPhone}</p>}
        <div className="p6-foot">
          <div className="p6-quiet">
            {slug && <Link href={`/campaigns/${slug}`}>View campaign</Link>}
            {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog danger trigger="Withdraw application" title="Withdraw this application?" onConfirm={() => withdraw(a.id)}>You can apply again while the campaign is open.</ConfirmDialog>}
            {!a.quotePaise && (a.status === "Selected" || a.status === "Content Submitted") && <ConfirmDialog danger trigger="Cancel this work" title="Cancel this barter work?" onConfirm={() => cancel(a.id)}>Use this if you did not receive what was offered, or cannot do the work. This cannot be undone.</ConfirmDialog>}
          </div>
          {v.cta && <Link className="btn btn-primary" href={`/deliverables#item-${a.id}`}>{v.cta}</Link>}
        </div>
      </article>
    );
  };

  const chips: Chip[] = [];
  if (action.length) chips.push({ to: "action", tone: "amber", text: <b>{action.length} need action</b> });
  if (next) chips.push({ to: `item-${next.a.id}`, text: <span>Next due <b>{next.when}</b></span> });
  if (waiting.length) chips.push({ to: "waiting", text: `${waiting.length} waiting` });
  if (total) chips.push({ to: "past", tone: "green", text: <span><b>{inr(total)}</b> earned</span> });

  return (
    <Shell title="My campaigns" data={data} chips={chips} answer={<><b>{action.length ? `${action.length} ${action.length === 1 ? "campaign needs" : "campaigns need"} your action.` : "Nothing needs your action."}</b>{waiting.length ? ` ${waiting.length} waiting on others.` : ""}</>}>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!all.length && <Empty icon="clipboard" title="No campaigns yet" line="Your first application will live here - status, next step and payment in one glance. Start with one near you." href="/home" cta="Browse campaigns" />}
      {!action.length && waiting.length > 0 && <p className="p6-clear"><span aria-hidden><Icon name="check" /></span><span><b>All caught up.</b> Nothing needs your action right now.</span></p>}
      {action.length > 0 && <Group id="action" title="Needs your action" note="Soonest date first.">{action.map((v, i) => card(v, action.length >= 3 && i === 0))}</Group>}
      {waiting.length > 0 && <Group id="waiting" title="Waiting" note="Nothing to do. You will be notified.">{waiting.map((v) => card(v, false))}</Group>}
      {past.length > 0 && <Group id="past" title="Past" note={total ? `${inr(total)} marked paid by agencies.` : undefined}>{past.map((v) => {
        const { a } = v;
        const slug = data.slugs.get(a.campaignId);
        const done = a.status === "Paid" || (a.status === "Approved" && !a.quotePaise);
        const paid = a.status === "Paid" && a.paidAt ? payment(v)[1] : undefined;
        return (
          <article key={a.id} id={`item-${a.id}`} className="p6-card">
            <Head word={v.word} tone={v.tone} />
            <Title name={a.agencyName} title={a.campaignTitle} area={a.area} {...money(a)} {...(paid ? { label: paid } : {})} />
            <Stepper v={v} />
            {slug && <div className="p6-quiet"><Link href={`/campaigns/${slug}`}>View campaign</Link></div>}
            {done && <details><summary>{a.reviewed ? "Reviews" : `Rate ${a.agencyName}`}</summary><Review side="creator" applicationId={a.id} about={a.agencyName} review={a} onSaved={reload} /></details>}
          </article>
        );
      })}</Group>}
    </Shell>
  );
}
