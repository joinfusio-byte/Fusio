"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, Badge, Bookmark, ButtonLink, DummyBadge, EmptyState } from "@fusio/ui";
import { inr, toCard, type ApiCampaign } from "../../../../lib/api";
import { isDummy } from "../../../../lib/dummy";
import { Pending } from "../../load";
import { byClosing, closingText, daysTo, longDay } from "../../../../lib/work-status";
import { Facts, Group, Logo, send, useHub, WorkPage, WorkSkeleton } from "../../../../features/work/ui";

const ended = ["Rejected", "Withdrawn", "Closed", "Cancelled"];
const payOf = (c: ApiCampaign) => {
  if (c.payType === "barter") return { amount: "Barter", label: c.barter || "no cash" };
  const amount = c.minPaise === c.maxPaise ? inr(c.minPaise) : `${inr(c.minPaise)}-${inr(c.maxPaise)}`;
  return { amount, label: c.payType === "mixed" ? "pay + barter" : "pay" };
};

export default function Saved() {
  const [failed, setFailed] = useState("");
  const [removed, setRemoved] = useState<ApiCampaign>();
  const [busy, setBusy] = useState("");
  const { data, error, reload } = useHub();
  // The undo message goes away by itself.
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(undefined), 8000);
    return () => clearTimeout(timer);
  }, [removed]);
  if (!data) return error ? <Pending error={error} retry={reload} /> : <WorkSkeleton title="Saved" />;
  const list = byClosing(data.saved);
  const first = list[0];
  const soon = list.filter((c) => daysTo(c.deadline) <= 6).length;

  const change = (c: ApiCampaign, on: boolean) => {
    setFailed(""); setBusy(c.id);
    send(`/me/saved/${c.id}`, on ? "PUT" : "DELETE")
      .then(async () => { await reload(); setRemoved(on ? undefined : c); }, (x: Error) => setFailed(x.message))
      .finally(() => setBusy(""));
  };

  const answer = first ? `${list.length} saved. ${first.agencyName} closes first: ${closingText(first.deadline).toLowerCase()} to apply.${soon ? ` ${soon} closing this week.` : ""}` : "Nothing saved.";

  return (
    <WorkPage title="Saved" data={data} answer={answer}>
      {failed && <Alert tone="danger" title={failed} />}
      {!first && <EmptyState title="Nothing saved yet" action={<ButtonLink href="/home">Browse campaigns</ButtonLink>}>Save a campaign you like and it will wait here, sorted by deadline.</EmptyState>}
      {first && <Group id="saved" title="Closing soonest first" note="Apply before the deadline. Spots fill up.">{list.map((c, i) => {
        const days = daysTo(c.deadline);
        const card = toCard(c);
        const mine = data.apps.find((a) => a.campaignId === c.id && !ended.includes(a.status));
        const full = card.spotsLeft === 0;
        const pay = payOf(c);
        return (
          <article key={c.id} id={`item-${c.id}`} className="card wk-card">
            <div className="wk-top">
              <Logo name={c.agencyName} />
              <p className="wk-who"><b>{c.agencyName}</b>{c.area && <span>{c.area}</span>}</p>
              <div className="wk-badges">
                {isDummy(c.id) && <DummyBadge />}
                {c.category && c.category !== "Other" && <Badge>{c.category}</Badge>}
                <Badge tone={days <= 2 ? "danger" : days <= 6 ? "warning" : "barter"}>{closingText(c.deadline)}</Badge>
              </div>
            </div>
            <h3><Link href={`/campaigns/${card.slug}`}>{c.title}</Link></h3>
            <p className="wk-pay"><span className="money">{pay.amount}</span><span>{pay.label}</span></p>
            <Facts items={[["Apply by", longDay(c.deadline)], ["Spots left", card.spotsLeft === undefined ? "Not stated" : full ? "None" : String(card.spotsLeft)], ["Deliverables", c.deliverables || "Not listed"]]} />
            <div className="wk-actions">
              <button type="button" className="btn btn-soft" aria-pressed disabled={busy === c.id} aria-label={`Saved. Remove ${c.title}`} onClick={() => change(c, false)}><Bookmark weight="fill" aria-hidden />Saved</button>
              {mine ? <Link className="btn btn-secondary wk-end" href={`/my-campaigns#item-${mine.id}`}>You applied. View status</Link>
                : <Link className={`btn wk-end ${full || i > 0 ? "btn-secondary" : "btn-primary"}`} href={`/campaigns/${card.slug}`}>{full ? "View campaign" : "Apply now"}</Link>}
            </div>
          </article>
        );
      })}</Group>}
      {removed && <div className="wk-toast" role="status"><span>Removed from Saved.</span><button type="button" className="btn btn-light btn-sm" onClick={() => change(removed, true)}>Undo</button></div>}
    </WorkPage>
  );
}
