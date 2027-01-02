"use client";
import { useState } from "react";
import { Alert, ButtonLink, EmptyState } from "@fusio/ui";
import { payNote } from "../../../../lib/work";
import { Pending } from "../../load";
import { actionFirst, money, payment, shortDay, views, type View } from "../../../../lib/work-status";
import { Facts, Group, send, useHub, WorkCard, WorkPage, WorkSkeleton } from "../../../../features/work/ui";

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
    <form className="wk-form" onSubmit={(e) => { e.preventDefault(); setBusy(true); void onSend(url).finally(() => setBusy(false)); }}>
      <div className="field">
        <label htmlFor={`link-${id}`}>{label}</label>
        <div className="wk-link">
          <input id={`link-${id}`} className="input" type="url" inputMode="url" pattern="https://.*" placeholder="https://" maxLength={500} required value={url} onChange={(e) => setUrl(e.target.value)} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={paste}>Paste link</button>
        </div>
        {note ? <p role="status" className="hint">{note}</p> : hint && <p className="hint">{hint}</p>}
      </div>
      <button type="submit" className={`btn btn-block ${primary ? "btn-primary" : "btn-secondary"}`} disabled={busy} aria-busy={busy}>{button}</button>
    </form>
  );
}

export default function Deliverables() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useHub();
  if (!data) return error ? <Pending error={error} retry={reload} /> : <WorkSkeleton title="Deliverables" />;
  // The same rules as My Campaigns decide what needs action.
  const mine = views(data.apps, data.work).filter((v) => v.w);
  const todo = actionFirst(mine);
  const done = mine.filter((v) => v.group !== "action");
  const next = todo.find((v) => v.due !== "9999");
  const post = (id: string, to: "deliverables" | "live") => (url: string) => {
    setFailed("");
    return send(`/applications/${id}/${to}`, "POST", { url }).then(reload, (x: Error) => setFailed(x.message));
  };

  const open = (v: View, first: boolean) => {
    const { a } = v, w = v.w!;
    const changes = w.latest?.status === "changes_requested";
    const [pay, paySub] = payment(v);
    return (
      <WorkCard key={a.id} v={v} pill={v.pill} {...money(a)}>
        <Facts items={[["What to do", v.todo, v.todoSub], ["By when", v.when, v.whenSub], ["Payment", pay, paySub]]} />
        {changes && w.latest?.note && <figure className="wk-note"><figcaption>What {a.agencyName} said</figcaption><blockquote>{w.latest.note}</blockquote></figure>}
        {w.latest && <p className="wk-sent">You sent: <Out url={w.latest.url} /></p>}
        {a.status === "Approved"
          ? <LinkForm id={a.id} label="Live post link" button="Save live post link" hint={a.quotePaise ? "Post it, then paste the live link so the agency can see it." : "Post it, then paste the live link."} primary={first} onSend={post(a.id, "live")} />
          : <LinkForm key={w.latest?.id ?? "first"} id={a.id} label={changes ? "Updated content link" : "Content link"} button={changes ? "Send updated link" : "Send content link"} hint="Paste a Drive, Instagram or YouTube link. The agency reviews it here." primary={first} onSend={post(a.id, "deliverables")} />}
      </WorkCard>
    );
  };

  const answer = todo.length ? `${todo.length} need your action.${next ? ` Next: ${next.a.agencyName}, ${next.when}.` : ""}` : "Nothing to submit.";

  return (
    <WorkPage title="Deliverables" data={data} answer={answer}>
      {failed && <Alert tone="danger" title={failed} />}
      {!mine.length && <EmptyState title="Nothing to deliver yet" action={<ButtonLink href="/home">Browse campaigns</ButtonLink>}>When an agency selects you, what to submit shows here.</EmptyState>}
      {todo.length > 0 && <Group id="todo" title="Needs your action" note="Soonest date first.">{todo.map((v, i) => open(v, i === 0))}</Group>}
      {done.length > 0 && <Group id="done" title="Done" note="Sent, approved and paid work.">{done.map((v) => {
        const { a } = v, w = v.w!;
        const live = w.latest?.liveUrl;
        const canLive = a.status === "Approved" || a.status === "Paid";
        return (
          <WorkCard key={a.id} v={v} {...money(a)} pill={a.status === "Paid" && a.paidAt ? { text: `Paid ${shortDay(a.paidAt)}`, tone: "green" } : undefined}>
            {a.status === "Content Submitted" && <p className="wk-sent">{a.agencyName} is checking it. You will be notified.</p>}
            {w.payBy && <p className="wk-sent">{payNote(w.payBy)}</p>}
            {w.latest && <p className="wk-sent">You sent: <Out url={w.latest.url} /></p>}
            {live && <p className="wk-sent">Live post: <Out url={live} /></p>}
            {canLive && w.latest && (live
              ? <details><summary>Change live link</summary><LinkForm key={live} id={a.id} label="Live post link" button="Change live link" onSend={post(a.id, "live")} /></details>
              : <LinkForm id={a.id} label="Live post link" button="Save live post link" onSend={post(a.id, "live")} />)}
          </WorkCard>
        );
      })}</Group>}
    </WorkPage>
  );
}
