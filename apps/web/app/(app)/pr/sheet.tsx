"use client";
// One sheet for both sides. The API decides what each person may do.
import Link from "next/link";
import { useCallback, useState } from "react";
import { ConfirmDialog } from "@fusio/ui";
import { api, inr, useLoad } from "../../../lib/api";
import { Pending } from "../load";
import "./pr.css";

type Row = { id: string; linked: boolean; instagram: string; link: string; notes: string; comment: string; decision: string; state: string; source: string; name: string; followers: number | null; avgViews: number | null; niche: string; area: string; quotePaise: number | null; appQuotePaise: number | null; commissionPaise: number };
type Data = {
  campaign: { id: string; title: string; area: string; status: string; payType: string; spots: number; filled: number; maxPaise: number; prOn: boolean };
  canEdit: boolean; canReview: boolean;
  assignment: { commissionBps: number; budgetPaise: number; joined: boolean; prName: string | null } | null;
  rows: Row[];
  totals: { count: number; approved: number; quotesPaise: number; commissionPaise: number; totalPaise: number };
};
type Match = { creatorId: string; name: string; area: string; niche: string; followers: number; checked: boolean };

const words: Record<string, string> = { draft: "Draft", sent: "Waiting for review", approved: "Approved", rejected: "Rejected", selected: "Selected", price_changed: "Price changed, approve again", needs_join: "Needs to join Fusio", waiting_apply: "Waiting for creator to apply", confirm_again: "Applied, confirm again" };
const paise = (rupees: string) => (rupees.trim() === "" ? null : Math.round(Number(rupees) * 100));
const num = (value: string) => (value.trim() === "" ? null : Math.round(Number(value)));
const count = (n: number | null) => (n === null ? "Not given" : n.toLocaleString("en-IN"));

export function Sheet({ side, campaignId }: { side: "creator" | "agency"; campaignId: string }) {
  const base = `/campaigns/${campaignId}/pr`;
  const load = useCallback(() => api<Data>(side, base), [side, base]);
  const { data, error, reload } = useLoad(load);
  const [note, setNote] = useState<{ ok: boolean; text: string }>();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  if (!data) return <><h1>PR shortlist</h1><Pending noTitle error={error} retry={reload} /></>;
  const { campaign, assignment, rows, totals, canEdit, canReview } = data;
  const barter = campaign.payType === "barter";

  /** Sends one change, says how it went and reloads. */
  const run = <T,>(path: string, method: string, body?: unknown, done?: (result: T) => string) => {
    setBusy(true);
    setNote(undefined);
    return api<T>(side, `${base}${path}`, method, body)
      .then((r) => { if (done) setNote({ ok: true, text: done(r) }); }, (e: Error) => setNote({ ok: false, text: e.message }))
      .then(reload)
      .finally(() => setBusy(false));
  };
  const download = () => api<{ csv: string }>(side, `${base}/export`).then(({ csv }) => {
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "shortlist.csv" });
    a.click();
    URL.revokeObjectURL(url);
  }, (e: Error) => setNote({ ok: false, text: e.message }));
  const drafts = rows.filter((r) => r.state === "draft").length;
  const over = !!assignment && totals.totalPaise > assignment.budgetPaise;

  return (<>
    <p><Link href={side === "agency" ? "/agency/new#yours" : "/pr"}>Back</Link></p>
    <h1>PR shortlist: {campaign.title}</h1>
    <p className="muted">{campaign.area} · {campaign.filled} of {campaign.spots} spots filled</p>
    {note && <p role={note.ok ? "status" : "alert"} className={note.ok ? "done" : "msg err"}>{note.text}</p>}

    {!campaign.prOn && <div className="card col">
      <h2>PR is off</h2>
      <p>No one outside your team can see this sheet.</p>
      {canReview && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run("", "PUT", { on: true })}>Assign PR</button>}
    </div>}

    {campaign.prOn && canReview && <form className="card col" key={`${assignment?.commissionBps}-${assignment?.budgetPaise}`} onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const terms = { commissionBps: Math.round(Number(form.get("commission")) * 100), budgetPaise: paise(String(form.get("budget"))) ?? 0 };
      const invite = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "invite";
      setLink("");
      if (invite) void run<{ token: string }>("/invite", "POST", terms, (r) => { setLink(`${location.origin}/pr/join#${r.token}`); return "Invite link created."; });
      else void run("/assignment", "PATCH", terms, () => "Saved.");
    }}>
      <h2>Your PR</h2>
      <p>{!assignment ? "No PR yet." : assignment.joined ? `${assignment.prName} has joined.` : "Invite sent. Not accepted yet."}</p>
      <label>Commission % (added on top of each quote)<input className="input" name="commission" type="number" min="0" max="100" step="0.01" required defaultValue={assignment ? assignment.commissionBps / 100 : ""} /></label>
      <label>Total budget (₹, including commission)<input className="input" name="budget" type="number" min="0" step="1" required defaultValue={(assignment?.budgetPaise ?? campaign.maxPaise * campaign.spots) / 100} /></label>
      {assignment && <button className="btn btn-primary" disabled={busy} value="save">Save commission and budget</button>}
      <button className={assignment ? "btn btn-outline" : "btn btn-primary"} disabled={busy} value="invite">{assignment ? "New invite link (replaces this PR)" : "Create invite link"}</button>
      {link && <label>Send this link. It works once, for 7 days.<input className="input" readOnly value={link} onFocus={(e) => e.target.select()} /></label>}
      {assignment && <ConfirmDialog trigger="Remove PR" title="Remove this PR?" onConfirm={() => { setLink(""); void run("/assignment", "DELETE", undefined, () => "PR removed. Rows are kept."); }}>They lose access at once. The rows stay.</ConfirmDialog>}
      <ConfirmDialog trigger="Turn PR off" title="Turn PR off?" onConfirm={() => void run("", "PUT", { on: false }, () => "PR is off.")}>The PR loses access. The rows stay.</ConfirmDialog>
    </form>}

    <ul className="pr-totals" aria-label="Totals">
      <li><b>{totals.count}</b> on the sheet</li>
      <li><b>{totals.approved}</b> approved</li>
      <li><b>{inr(totals.quotesPaise)}</b> approved quotes</li>
      <li><b>{inr(totals.commissionPaise)}</b> commission</li>
      <li><b>{inr(totals.totalPaise)}</b> {assignment ? `of ${inr(assignment.budgetPaise)} budget` : "total"}</li>
    </ul>
    {over && <p role="alert" className="msg err">The approved total is {inr(totals.totalPaise - assignment.budgetPaise)} over budget.</p>}

    {canEdit && <AddCreator side={side} base={base} barter={barter} onAdd={(body) => run<{ linked: boolean }>("/rows", "POST", body, (r) => (r.linked ? "Added with their Fusio profile." : "Added. Not linked to a Fusio profile."))} />}

    <div className="row" style={{ flexWrap: "wrap" }}>
      {canEdit && <button type="button" className="btn btn-primary" disabled={busy || !drafts} onClick={() => run<{ sent: number }>("/send", "POST", undefined, (r) => `Sent ${r.sent} for approval.`)}>Send for approval ({drafts})</button>}
      {canReview && campaign.prOn && <ConfirmDialog trigger="Confirm selection" title="Confirm the approved creators?" onConfirm={() => void run<{ selected: number; waiting: number; needsJoin: number; priceChanged: number }>("/confirm", "POST", undefined, (r) => `${r.selected} selected, ${r.waiting} waiting to apply, ${r.needsJoin} need to join, ${r.priceChanged} need approval again.`)}>Creators who have applied at the approved price become Selected. If this fills the last spot, everyone else still waiting is closed. {over ? "The total is over budget." : ""}</ConfirmDialog>}
      {!!rows.length && <button type="button" className="btn btn-outline" onClick={download}>Export for Excel</button>}
    </div>

    {!rows.length ? <p className="card">No creators on the sheet yet.</p> : (
      <table className="pr-table">
        <thead><tr><th scope="col">Name</th><th scope="col">Reach</th><th scope="col">Niche and area</th><th scope="col">Quote</th><th scope="col">Status</th><th scope="col">Notes</th></tr></thead>
        <tbody>{rows.map((r) => {
          const locked = r.state === "selected";
          const price = barter ? 0 : r.appQuotePaise ?? r.quotePaise ?? 0;
          return (<tr key={r.id}>
            <td data-label="Name">
              <b>{r.name}</b>
              <a href={`https://www.instagram.com/${r.instagram}/`} target="_blank" rel="noreferrer">@{r.instagram}</a>
              {r.link && <a href={r.link} target="_blank" rel="noreferrer">Link</a>}
              {r.linked && canReview && <span className="muted">On Fusio</span>}
            </td>
            <td data-label="Reach"><span>{count(r.followers)} followers</span><span>{count(r.avgViews)} avg views</span><small className="muted">{r.source}</small></td>
            <td data-label="Niche and area"><span>{r.niche || "Not given"}</span><span>{r.area || "Not given"}</span></td>
            <td data-label="Quote">
              {barter ? <span>Barter, no cash</span> : canEdit && !locked
                ? <input key={r.quotePaise ?? ""} className="input" type="number" min="0" aria-label={`Quote in rupees for ${r.name}`} defaultValue={r.quotePaise === null ? "" : r.quotePaise / 100} onBlur={(e) => { const next = paise(e.target.value); if (next !== r.quotePaise) void run(`/rows/${r.id}`, "PATCH", { quotePaise: next }, () => "Quote saved."); }} />
                : <span>{r.quotePaise === null ? "No quote" : inr(r.quotePaise)}</span>}
              {!barter && r.appQuotePaise !== null && r.appQuotePaise !== r.quotePaise && <span className="msg err">Creator asked {inr(r.appQuotePaise)}</span>}
              {!!r.commissionPaise && <small className="muted">+ {inr(r.commissionPaise)} commission</small>}
            </td>
            <td data-label="Status">
              <b>{words[r.state]}</b>
              {r.comment && <span>Comment: {r.comment}</span>}
              {canReview && campaign.prOn && !locked && r.decision !== "draft" && <>
                {(r.decision !== "approved" || r.state === "price_changed") && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run(`/rows/${r.id}/review`, "PATCH", { decision: "approved", quotePaise: price }, () => "Approved.")}>Approve{!barter && price ? ` ${inr(price)}` : ""}</button>}
                {r.decision !== "rejected" && <button type="button" className="btn btn-outline" disabled={busy} onClick={() => run(`/rows/${r.id}/review`, "PATCH", { decision: "rejected" }, () => "Rejected.")}>Reject</button>}
                <input key={r.comment} className="input" maxLength={500} placeholder="Add a comment" aria-label={`Comment on ${r.name}`} defaultValue={r.comment} onBlur={(e) => { if (e.target.value.trim() !== r.comment) void run(`/rows/${r.id}/review`, "PATCH", { comment: e.target.value }, () => "Comment saved."); }} />
              </>}
            </td>
            <td data-label="Notes">
              {canEdit && !locked
                ? <input key={r.notes} className="input" maxLength={500} aria-label={`Notes for ${r.name}`} defaultValue={r.notes} onBlur={(e) => { if (e.target.value.trim() !== r.notes) void run(`/rows/${r.id}`, "PATCH", { notes: e.target.value }, () => "Notes saved."); }} />
                : <span>{r.notes}</span>}
              {canEdit && !locked && <ConfirmDialog trigger="Remove" title={`Remove ${r.name}?`} onConfirm={() => void run(`/rows/${r.id}`, "DELETE", undefined, () => "Removed.")}>The row is deleted from the sheet.</ConfirmDialog>}
            </td>
          </tr>);
        })}</tbody>
      </table>
    )}
  </>);
}

function AddCreator({ side, base, barter, onAdd }: { side: "creator" | "agency"; base: string; barter: boolean; onAdd: (body: unknown) => Promise<unknown> }) {
  const [handle, setHandle] = useState("");
  const [matches, setMatches] = useState<Match[]>();
  const [failed, setFailed] = useState("");
  const reset = () => { setHandle(""); setMatches(undefined); };
  const find = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed("");
    api<{ items: Match[] }>(side, `${base}/lookup?instagram=${encodeURIComponent(handle)}`).then((r) => setMatches(r.items), (x: Error) => setFailed(x.message));
  };
  const clean = () => handle.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");
  return (<div className="card col">
    <h2>Add creator</h2>
    <form className="col" onSubmit={find}>
      <label>Instagram ID<input className="input" required value={handle} onChange={(e) => { setHandle(e.target.value); setMatches(undefined); }} placeholder="username or profile link" /></label>
      <button className="btn btn-outline">Find</button>
    </form>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {matches?.map((m) => (<div key={m.creatorId} className="col">
      <p><b>{m.name}</b> · {m.niche} · {m.area} · {m.followers.toLocaleString("en-IN")} followers · {m.checked ? "Checked by Fusio" : "Self-reported"}</p>
      <button type="button" className="btn btn-primary" onClick={() => void onAdd({ instagram: clean(), creatorId: m.creatorId }).then(reset)}>Add {m.name}</button>
    </div>))}
    {matches && <form className="col" onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const value = (n: string) => String(form.get(n) ?? "").trim();
      void onAdd({ instagram: clean(), name: value("name") || undefined, link: value("link"), followers: num(value("followers")), avgViews: num(value("views")), niche: value("niche"), area: value("area"), quotePaise: barter ? 0 : paise(value("quote")), notes: value("notes") }).then(reset);
    }}>
      <p>{matches.length ? "Not the right person? Enter their details." : "No Fusio profile found. Enter their details."}</p>
      <label>Name<input className="input" name="name" required maxLength={80} /></label>
      <label>Link (optional, https)<input className="input" name="link" type="url" maxLength={300} /></label>
      <label>Followers<input className="input" name="followers" type="number" min="0" /></label>
      <label>Avg views<input className="input" name="views" type="number" min="0" /></label>
      <label>Niche<input className="input" name="niche" maxLength={40} /></label>
      <label>Area<input className="input" name="area" maxLength={80} /></label>
      {!barter && <label>Quote (₹)<input className="input" name="quote" type="number" min="0" /></label>}
      <label>Notes<input className="input" name="notes" maxLength={500} /></label>
      <button className="btn btn-primary">Add to sheet</button>
    </form>}
  </div>);
}
