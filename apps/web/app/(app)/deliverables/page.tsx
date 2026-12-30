"use client";
import { useState } from "react";
import { payNote } from "../../../lib/work";
import { Pending } from "../load";
import { actionFirst, money, payment, views, type View } from "../p6/model";
import { Empty, Facts, Group, Head, send, Shell, Title, useHub, type Chip } from "../p6/ui";

const Out = ({ url }: { url: string }) => <a href={url} target="_blank" rel="noreferrer noopener">{url}</a>;

/** One https link, with a paste button for phones. */
function LinkForm({ id, label, button, primary, onSend }: { id: string; label: string; button: string; primary?: boolean; onSend: (url: string) => Promise<unknown> }) {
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
        <input id={`link-${id}`} className="input" type="url" inputMode="url" pattern="https://.*" placeholder="https://" maxLength={500} required value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" className="btn btn-outline" onClick={paste}>Paste</button>
      </div>
      {note && <p role="status" className="muted small">{note}</p>}
      <button className={`btn ${primary ? "btn-primary" : "btn-outline"}`} disabled={busy} aria-busy={busy}>{button}</button>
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
        {changes && w.latest?.note && <figure className="p6-note" style={{ marginInline: 0, marginBottom: 0 }}><figcaption>What {a.agencyName} said</figcaption><blockquote>{w.latest.note}</blockquote></figure>}
        {w.latest && <p className="p6-sent">You sent: <Out url={w.latest.url} /></p>}
        {a.status === "Approved"
          ? <LinkForm id={a.id} label="Link to the live post" button="Save live link" primary onSend={post(a.id, "live")} />
          : <LinkForm key={w.latest?.id ?? "first"} id={a.id} label={changes ? "Updated content link" : "Content link"} button={changes ? "Re-submit link" : "Submit link"} primary onSend={post(a.id, "deliverables")} />}
      </article>
    );
  };

  const chips: Chip[] = [];
  if (todo.length) chips.push({ to: "todo", tone: "amber", text: <b>{todo.length} need action</b> });
  if (next) chips.push({ to: `item-${next.a.id}`, text: <span>Next due <b>{next.when}</b></span> });
  if (done.length) chips.push({ to: "done", tone: "green", text: `${done.length} done or waiting` });

  return (
    <Shell title="Deliverables" data={data} chips={chips} answer={todo.length ? <><b>{todo.length} need your action.</b>{next ? ` Next: ${next.a.agencyName}, ${next.when}.` : ""}</> : <b>Nothing to submit.</b>}>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!mine.length && <Empty icon="check" title="Nothing to deliver yet" line="When an agency selects you, what to submit shows here." href="/my-campaigns" cta="View my campaigns" />}
      {todo.length > 0 && <Group id="todo" title="Needs your action" note="Soonest date first.">{todo.map((v, i) => open(v, todo.length >= 3 && i === 0))}</Group>}
      {done.length > 0 && <Group id="done" title="Done" note="Sent, approved and paid work.">{done.map((v) => {
        const { a } = v, w = v.w!;
        const live = w.latest?.liveUrl;
        const canLive = a.status === "Approved" || a.status === "Paid";
        return (
          <article key={a.id} id={`item-${a.id}`} className="p6-card">
            <Head word={v.word} tone={v.tone} pill={a.status === "Paid" || (a.status === "Approved" && !a.quotePaise) ? { text: "✓ Done", tone: "green" } : undefined} />
            <Title name={a.agencyName} title={a.campaignTitle} area={a.area} {...money(a)} />
            {a.status === "Content Submitted" && <p className="p6-sent">{a.agencyName} is checking it. You will be notified.</p>}
            {w.payBy && <p className="p6-sent">{payNote(w.payBy)}</p>}
            {w.latest && <p className="p6-sent">You sent: <Out url={w.latest.url} /></p>}
            {live && <p className="p6-sent">Live post: <Out url={live} /></p>}
            {canLive && w.latest && (live
              ? <details><summary>Change live link</summary><LinkForm key={live} id={a.id} label="Link to the live post" button="Change live link" onSend={post(a.id, "live")} /></details>
              : <LinkForm id={a.id} label="Link to the live post" button="Save live link" onSend={post(a.id, "live")} />)}
          </article>
        );
      })}</Group>}
    </Shell>
  );
}
