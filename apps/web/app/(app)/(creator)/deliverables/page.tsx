"use client";
import { useState } from "react";
import { payNote } from "../../../../lib/work";
import { Pending } from "../../load";
import { actionFirst, money, payment, shortDay, views, type View } from "../../../../lib/work-status";
import { Empty, Facts, Group, Head, send, Shell, Title, useHub, type Chip } from "../../../../features/work/ui";

const Out = ({ url }: { url: string }) => <a className="break-all" href={url} target="_blank" rel="noreferrer noopener">{url}</a>;

/** One https link, with a paste button for phones. */
function LinkForm({ id, label, button, hint, primary, onSend }: { id: string; label: string; button: string; hint?: string; primary?: boolean; onSend: (url: string) => Promise<unknown> }) {
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const paste = () => {
    setNote("");
    const manual = () => setNote("Press and hold the box, then choose Paste.");
    if (!navigator.clipboard?.readText) return manual();
    navigator.clipboard.readText().then((text) => (text.trim() ? setUrl(text.trim()) : manual()), manual);
  };
  return (
    <form className="p6-form" onSubmit={(e) => { e.preventDefault(); setBusy(true); void onSend(url).finally(() => setBusy(false)); }}>
      <label htmlFor={`link-${id}`}>{label}</label>
      <div className="p6-input">
        <div className="p6-field">
        <input id={`link-${id}`} className="input" type="url" inputMode="url" pattern="https://.*" placeholder="https://" maxLength={500} required value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" className="btn btn-outline" onClick={paste}>Paste link</button>
        </div>
        <button type="submit" className={`btn ${primary ? "btn-primary" : "btn-outline"}`} disabled={busy} aria-busy={busy}>{button}</button>
      </div>
      {note ? <p role="status" className="muted small">{note}</p> : hint && <p className="muted small">{hint}</p>}
    </form>
  );
}

export default function Deliverables() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useHub();
  if (!data) return <Pending error={error} retry={reload} />;
  // The same rules as My Campaigns decide what needs action.
  const mine = views(data.apps, data.work).filter((v) => v.w);
  const todo = actionFirst(mine);
  const done = mine.filter((v) => v.group !== "action");
  const next = todo.find((v) => v.due !== "9999");
  const post = (id: string, to: "deliverables" | "live") => (url: string) => {
    setFailed("");
    return send(`/applications/${id}/${to}`, "POST", { url }).then(reload, (x: Error) => setFailed(x.message));
  };

  const open = (v: View, wide: boolean) => {
    const { a } = v, w = v.w!;
    const changes = w.latest?.status === "changes_requested";
    const [pay, paySub] = payment(v);
    return (
      <article key={a.id} id={`item-${a.id}`} className={`p6-card${changes ? " p6-attention" : ""}${wide ? " p6-wide" : ""}`}>
        <Head word={v.word} tone={v.tone} pill={v.pill} />
        <Title name={a.agencyName} title={a.campaignTitle} area={a.area} {...money(a)} />
        <Facts items={[["What to do", v.todo, v.todoSub], ["By when", v.when, v.whenSub], ["Payment", pay, paySub]]} />
        {changes && w.latest?.note && <figure className="p6-note mx-0 mb-0"><figcaption>What {a.agencyName} said</figcaption><blockquote>{w.latest.note}</blockquote></figure>}
        {w.latest && <p className="p6-sent">You sent: <Out url={w.latest.url} /></p>}
        {a.status === "Approved"
          ? <LinkForm id={a.id} label="Live post link" button="Save live post link" hint={a.quotePaise ? "Post it, then paste the live link so the agency can see it." : "Post it, then paste the live link."} primary onSend={post(a.id, "live")} />
          : <LinkForm key={w.latest?.id ?? "first"} id={a.id} label={changes ? "Updated content link" : "Content link"} button={changes ? "Send updated link" : "Send content link"} hint="Paste a Drive, Instagram or YouTube link. The agency reviews it here." primary onSend={post(a.id, "deliverables")} />}
      </article>
    );
  };

  const chips: Chip[] = [];
  if (todo.length) chips.push({ to: "todo", tone: "amber", text: <b>{todo.length} need action</b> });
  if (next) chips.push({ to: `item-${next.a.id}`, text: <span>Next due <b>{next.when}</b></span> });
  if (done.length) chips.push({ to: "done", tone: "green", text: "Done and paid record" });

  return (
    <Shell title="Deliverables" data={data} chips={chips} answer={todo.length ? <><b>{todo.length} need your action.</b>{next ? ` Next: ${next.a.agencyName}, ${next.when}.` : ""}</> : <b>Nothing to submit.</b>}>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!mine.length && <Empty icon="check" title="Nothing to deliver yet" line="When an agency selects you, what to submit shows here." href="/home" cta="Browse campaigns" />}
      {todo.length > 0 && <Group id="todo" title="Needs your action" note="Soonest date first.">{todo.map((v, i) => open(v, todo.length >= 3 && i === 0))}</Group>}
      {done.length > 0 && <Group id="done" title="Done" note="Sent, approved and paid work.">{done.map((v) => {
        const { a } = v, w = v.w!;
        const live = w.latest?.liveUrl;
        const canLive = a.status === "Approved" || a.status === "Paid";
        return (
          <article key={a.id} id={`item-${a.id}`} className="p6-card">
            <Head word={v.word} tone={v.tone} tick={a.status === "Paid" || (a.status === "Approved" && !a.quotePaise)} pill={a.status === "Paid" && a.paidAt ? { text: `Paid ${shortDay(a.paidAt)}`, tone: "green" } : undefined} />
            <Title name={a.agencyName} title={a.campaignTitle} area={a.area} {...money(a)} />
            {a.status === "Content Submitted" && <p className="p6-sent">{a.agencyName} is checking it. You will be notified.</p>}
            {w.payBy && <p className="p6-sent">{payNote(w.payBy)}</p>}
            {w.latest && <p className="p6-sent">You sent: <Out url={w.latest.url} /></p>}
            {live && <p className="p6-sent">Live post: <Out url={live} /></p>}
            {canLive && w.latest && (live
              ? <details><summary>Change live link</summary><LinkForm key={live} id={a.id} label="Live post link" button="Change live link" onSend={post(a.id, "live")} /></details>
              : <LinkForm id={a.id} label="Live post link" button="Save live post link" onSend={post(a.id, "live")} />)}
          </article>
        );
      })}</Group>}
    </Shell>
  );
}
