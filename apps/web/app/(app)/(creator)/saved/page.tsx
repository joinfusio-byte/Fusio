"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { inr, toCard, type ApiCampaign } from "../../../../lib/api";
import { Icon } from "../../glyph";
import { Pending } from "../../load";
import { byClosing, closingText, daysTo, longDay, shortDay } from "../../../../lib/work-status";
import { Empty, Facts, Group, Head, send, Shell, Title, useHub, type Chip } from "../../../../features/work/ui";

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
  if (!data) return <Pending error={error} retry={reload} />;
  const list = byClosing(data.saved);
  const first = list[0];
  const soon = list.filter((c) => daysTo(c.deadline) <= 6).length;

  const change = (c: ApiCampaign, on: boolean) => {
    setFailed(""); setBusy(c.id);
    send(`/me/saved/${c.id}`, on ? "PUT" : "DELETE")
      .then(async () => { await reload(); setRemoved(on ? undefined : c); }, (x: Error) => setFailed(x.message))
      .finally(() => setBusy(""));
  };

  const chips: Chip[] = [];
  if (first) chips.push({ to: "saved", text: <b>{list.length} saved</b> }, { to: `item-${first.id}`, tone: "amber", text: <span>Closes first <b>{shortDay(first.deadline)}</b></span> });
  if (soon) chips.push({ to: "saved", tone: "amber", text: `${soon} closing this week` });

  return (
    <Shell title="Saved" data={data} chips={chips} answer={first ? <><b>{first.agencyName} closes first.</b> {closingText(first.deadline)} to apply.</> : <b>Nothing saved.</b>}>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!first && <Empty icon="bookmark" title="Nothing saved yet" line="Save a campaign you like and it will wait here, sorted by deadline, so a good one never slips past you." href="/home" cta="Browse campaigns" />}
      {first && <Group id="saved" title="Closing soonest first" note="Apply before the deadline. Spots fill up.">{list.map((c, i) => {
        const days = daysTo(c.deadline);
        const card = toCard(c);
        const mine = data.apps.find((a) => a.campaignId === c.id && !ended.includes(a.status));
        const full = card.spotsLeft === 0;
        return (
          <article key={c.id} id={`item-${c.id}`} className={`p6-card${days <= 2 ? " p6-attention" : ""}${list.length >= 3 && i === 0 ? " p6-wide" : ""}`}>
            <Head word={closingText(c.deadline)} tone={days <= 2 ? "red" : days <= 6 ? "amber" : "accent"} pill={c.category && c.category !== "Other" ? { text: c.category, tone: "grey" } : undefined} />
            <Title name={c.agencyName} title={c.title} area={c.area} {...payOf(c)} />
            <Facts items={[["Apply by", longDay(c.deadline)], ["Spots left", card.spotsLeft === undefined ? "Not stated" : full ? "None" : String(card.spotsLeft)], ["Deliverables", c.deliverables || "Not listed"]]} />
            <div className="p6-foot">
              <div className="p6-quiet"><button type="button" className="p6-save" aria-pressed disabled={busy === c.id} aria-label={`Saved. Remove ${c.title}`} onClick={() => change(c, false)}><Icon name="bookmark" /><span className="sr-only">Saved</span></button></div>
              {mine ? <Link className="btn btn-outline" href={`/my-campaigns#item-${mine.id}`}>You applied. View status</Link>
                : <Link className={`btn ${full ? "btn-outline" : "btn-primary"}`} href={`/campaigns/${card.slug}`}>{full ? "View campaign" : "Apply now"}</Link>}
            </div>
          </article>
        );
      })}</Group>}
      {removed && <div className="p6-toast" role="status"><span>Removed from Saved.</span><button type="button" onClick={() => change(removed, true)}>Undo</button></div>}
    </Shell>
  );
}
