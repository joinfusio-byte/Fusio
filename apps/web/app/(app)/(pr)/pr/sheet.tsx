"use client";
// One sheet for both sides. The API decides what each person may do.
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Alert, Badge, DummyBadge, EmptyState, NumberField, PageHeader, type BadgeTone } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../lib/api";
import { isDummy } from "../../../../lib/dummy";
import { BizPending, Confirm } from "../../../../features/business/ui";
import { shortSummary } from "../../passport-view";
import "../../../../features/pr/pr.css";

type Row = { id: string; linked: boolean; instagram: string; link: string; notes: string; comment: string; decision: string; state: string; source: string; name: string; followers: number | null; avgViews: number | null; niche: string; area: string; quotePaise: number | null; appQuotePaise: number | null; commissionPaise: number; earnedCommissionPaise?: number; phone?: string; paid?: boolean; passport: { completed: number; onTime: number; onTimeOf: number; rating?: number | null } | null };
type Data = {
  campaign: { id: string; title: string; area: string; status: string; payType: string; spots: number; filled: number; maxPaise: number; prOn: boolean };
  canEdit: boolean; canReview: boolean;
  assignment: { commissionBps: number; budgetPaise: number; joined: boolean; prName: string | null } | null;
  rows: Row[];
  totals: { count: number; approved: number; quotesPaise: number; commissionPaise: number; expectedCommissionPaise?: number; earnedCommissionPaise?: number; totalPaise: number };
};
type Match = { creatorId: string; name: string; area: string; niche: string; followers: number; checked: boolean; synced?: boolean };

const words: Record<string, string> = { draft: "Draft", sent: "Waiting for review", approved: "Approved", rejected: "Rejected", selected: "Selected", price_changed: "Price changed, approve again", needs_join: "Needs to join Fusio", waiting_apply: "Waiting for creator to apply", confirm_again: "Applied, confirm again" };
const tones: Record<string, BadgeTone> = { sent: "info", approved: "success", rejected: "danger", selected: "success", price_changed: "warning", needs_join: "warning", waiting_apply: "info", confirm_again: "warning" };
const paise = (rupees: string) => (rupees.trim() === "" ? null : Math.round(Number(rupees) * 100));
const num = (value: string) => (value.trim() === "" ? null : Math.round(Number(value)));
const count = (n: number | null) => (n === null ? "Not given" : n.toLocaleString("en-IN"));
const cells = {
  name: { label: "Name", aria: "Name", type: "text", max: 80 },
  link: { label: "Link", aria: "Link", type: "url", max: 300 },
  followers: { label: "Followers", aria: "Followers", type: "number", max: undefined },
  avgViews: { label: "Average views", aria: "Average views", type: "number", max: undefined },
  niche: { label: "Niche", aria: "Niche", type: "text", max: 40 },
  area: { label: "Area", aria: "Area", type: "text", max: 80 },
  quotePaise: { label: "Quote", aria: "Quote in rupees", type: "number", max: undefined },
  notes: { label: "Notes", aria: "Notes", type: "text", max: 500 },
} as const;

export function Sheet({ side, campaignId }: { side: "creator" | "agency"; campaignId: string }) {
  const base = `/campaigns/${campaignId}/pr`;
  const load = useCallback(() => api<Data>(side, base), [side, base]);
  const { data, error, reload } = useLoad(load);
  const [note, setNote] = useState<{ ok: boolean; text: string }>();
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  // Counts failed saves, so a cell goes back to the saved value instead of looking saved.
  const [fails, setFails] = useState(0);
  if (!data) return <BizPending error={error} retry={reload} title="Invited PR sheet" stats={false} side={false} />;
  const { campaign, assignment, rows, totals, canEdit, canReview } = data;
  const barter = campaign.payType === "barter";

  /** Sends one change, says how it went and reloads. Answers true when it worked. */
  const run = <T,>(path: string, method: string, body?: unknown, done?: (result: T) => string) => {
    setBusy(true);
    setNote(undefined);
    return api<T>(side, `${base}${path}`, method, body)
      // The message comes after the reload, so it never shows before the sheet has caught up.
      .then((r) => reload().then(() => { if (done) setNote({ ok: true, text: done(r) }); return true; }),
        (e: Error) => reload().then(() => { setNote({ ok: false, text: e.message }); setFails((n) => n + 1); return false; }))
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
  const reviewing = canReview && campaign.prOn;

  /** One editable cell. It saves when the person leaves the box. */
  const edit = (r: Row, key: keyof typeof cells) => {
    const { label, aria, type, max } = cells[key];
    const saved = r[key];
    const shown = saved === null ? "" : key === "quotePaise" ? String(Number(saved) / 100) : String(saved);
    const blur = (e: React.FocusEvent<HTMLInputElement>) => {
      const text = e.target.value.trim();
      // A row always keeps a name.
      if (key === "name" && !text) { e.target.value = shown; return; }
      const next = key === "quotePaise" ? paise(text) : key === "followers" || key === "avgViews" ? num(text) : text;
      if (next !== saved) void run(`/rows/${r.id}`, "PATCH", { [key]: next }, () => `${label} saved.`);
    };
    return type === "number"
      ? <NumberField key={`${shown}-${fails}`} decimal={key === "quotePaise"} min={0} aria-label={`${aria} for ${r.name}`} defaultValue={shown} onBlur={blur} />
      : <input key={`${shown}-${fails}`} className="input" type={type} maxLength={max} aria-label={`${aria} for ${r.name}`} defaultValue={shown} onBlur={blur} />;
  };

  return (<div className="page biz pr-wide">
    <PageHeader title={campaign.title} sub={`${campaign.area} · ${campaign.filled} of ${campaign.spots} spots filled`}>
      <p><Link className="link small" href={side === "agency" ? "/agency/campaigns" : "/pr"}>{side === "agency" ? "Back to campaigns" : "Back to sheets"}</Link></p>
      {isDummy(campaign.id) && <p><DummyBadge /></p>}
    </PageHeader>
    {note && <Alert tone={note.ok ? "success" : "danger"} title={note.text} />}

    {!campaign.prOn && <section className="card">
      <h2>Invited PR is off</h2>
      <p className="muted">No one outside your team can see this sheet.</p>
      {canReview && <div className="row"><button type="button" className="btn btn-primary" disabled={busy} onClick={() => run("", "PUT", { on: true })}>Invite a PR</button></div>}
    </section>}

    {(reviewing || canEdit) && <div className="biz-grid">
      {reviewing && <form className="card" key={`${assignment?.commissionBps}-${assignment?.budgetPaise}`} onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const terms = { commissionBps: Math.round(Number(form.get("commission")) * 100), budgetPaise: paise(String(form.get("budget"))) ?? 0 };
        const invite = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "invite";
        setLink("");
        if (invite) void run<{ token: string }>("/invite", "POST", terms, (r) => { setLink(`${location.origin}/pr/join#${r.token}`); return "Invite link created."; });
        else void run("/assignment", "PATCH", terms, () => "Saved.");
      }}>
        <h2>Invited PR</h2>
        <p className="muted">{!assignment ? "No invited PR yet." : assignment.joined ? `${assignment.prName} has joined.` : "Invite sent. Not accepted yet."}</p>
        <label className="field"><span className="label">Commission % (added on top of each quote)</span><NumberField name="commission" decimal min={0} max={100} required defaultValue={assignment ? assignment.commissionBps / 100 : ""} /></label>
        <label className="field"><span className="label">Total budget (₹, including commission)</span><NumberField name="budget" decimal min={0} required defaultValue={(assignment?.budgetPaise ?? campaign.maxPaise * campaign.spots) / 100} /></label>
        <div className="row">
          {assignment && <button type="submit" className="btn btn-soft" disabled={busy} value="save">Save commission and budget</button>}
          <button type="submit" className={assignment ? "btn btn-secondary" : "btn btn-primary"} disabled={busy} value="invite">{assignment ? "New invite link" : "Create invite link"}</button>
        </div>
        {assignment && <p className="hint">A new invite link replaces this invited PR.</p>}
        {link && <label className="field"><span className="label">Send this link. It works once, for 7 days.</span><input className="input" readOnly value={link} onFocus={(e) => e.target.select()} /></label>}
        <div className="row">
          {assignment && <Confirm variant="ghost" danger trigger="Remove invited PR" title="Remove this invited PR?" onConfirm={() => { setLink(""); void run("/assignment", "DELETE", undefined, () => "Invited PR removed. Rows are kept."); }}>They lose access at once. The rows stay.</Confirm>}
          <Confirm variant="ghost" trigger="Turn invited PR off" title="Turn invited PR off?" onConfirm={() => void run("", "PUT", { on: false }, () => "Invited PR is off.")}>The invited PR loses access. The rows stay.</Confirm>
        </div>
      </form>}
      {canEdit && <AddCreator side={side} base={base} barter={barter} onAdd={(body) => run<{ linked: boolean }>("/rows", "POST", body, (r) => (r.linked ? "Added with their Fusio profile." : "Added. Not linked to a Fusio profile."))} />}
    </div>}

    <ul className="stats" aria-label="Totals">
      <li className="stat"><span>On the sheet</span><b>{totals.count}</b></li>
      <li className="stat"><span>Approved</span><b>{totals.approved}</b></li>
      <li className="stat"><span>Approved quotes</span><b>{inr(totals.quotesPaise)}</b></li>
      <li className="stat"><span>Expected commission</span><b>{inr(totals.expectedCommissionPaise ?? totals.commissionPaise)}</b></li>
      <li className="stat"><span>Earned commission (paid creators)</span><b>{inr(totals.earnedCommissionPaise ?? 0)}</b></li>
      <li className="stat"><span>Total</span><b>{inr(totals.totalPaise)}</b></li>
    </ul>
    {assignment && <div className="card">
      <p><b>{inr(totals.totalPaise)}</b> of {inr(assignment.budgetPaise)} budget used.{over ? "" : ` ${inr(assignment.budgetPaise - totals.totalPaise)} left.`}</p>
      <div className="progress" role="progressbar" aria-label="Budget used" aria-valuemin={0} aria-valuemax={assignment.budgetPaise} aria-valuenow={Math.min(totals.totalPaise, assignment.budgetPaise)}>
        <i style={{ width: `${Math.min(100, (totals.totalPaise / Math.max(assignment.budgetPaise, 1)) * 100)}%` }} />
      </div>
    </div>}
    {over && <Alert tone="danger" title={`The approved total is ${inr(totals.totalPaise - assignment.budgetPaise)} over budget.`} />}

    <div className="row">
      {canEdit && <button type="button" className={reviewing ? "btn btn-soft" : "btn btn-primary"} disabled={busy || !drafts} onClick={() => run<{ sent: number }>("/send", "POST", undefined, (r) => `Sent ${r.sent} for approval.`)}>Send for approval ({drafts})</button>}
      {reviewing && <Confirm variant="primary" size="md" trigger="Confirm selection" title="Confirm the approved creators?" onConfirm={() => void run<{ selected: number; waiting: number; needsJoin: number; priceChanged: number }>("/confirm", "POST", undefined, (r) => `${r.selected} selected, ${r.waiting} waiting to apply, ${r.needsJoin} need to join, ${r.priceChanged} need approval again.`)}>Creators who have applied at the approved price become Selected. If this fills the last spot, everyone else still waiting is closed. {over ? "The total is over budget." : ""}</Confirm>}
      {!!rows.length && <button type="button" className="btn btn-secondary" onClick={download}>Download CSV</button>}
    </div>

    {!rows.length ? <EmptyState title="No creators on the sheet yet">{canEdit ? "Add a creator above and they will appear here with their quote and status." : "Creators the invited PR adds will appear here for your review."}</EmptyState> : (
      <div className="table-wrap pr-scroll" role="region" aria-label="Shortlist sheet" tabIndex={0}>
      <table className="pr-table">
        <thead><tr>{["Name", "Instagram ID", "Link", "Followers", "Avg views", "Niche", "Area", "Quote", "Status", "Notes"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => {
          const locked = r.state === "selected";
          const price = barter ? 0 : r.appQuotePaise ?? r.quotePaise ?? 0;
          const open = canEdit && !locked;
          // Linked rows show the creator's own profile, so the PR cannot type over it.
          const own = open && !r.linked;
          return (<tr key={r.id}>
            <td data-label="Name" className="wide"><div className="col tight">
              {own ? edit(r, "name") : <b>{r.name}</b>}
              {r.linked && <small className="muted">On Fusio</small>}
              {r.passport && <small className="muted">{shortSummary(r.passport)}</small>}
            </div></td>
            <td data-label="Instagram ID" className="wide"><a className="link" href={`https://www.instagram.com/${r.instagram}/`} target="_blank" rel="noreferrer">@{r.instagram}</a></td>
            <td data-label="Link" className="wide"><div className="col tight">
              {open && edit(r, "link")}
              {r.link ? <a className="link" href={r.link} target="_blank" rel="noreferrer">Open link</a> : !open && <span>Not given</span>}
            </div></td>
            <td data-label="Followers"><div className="col tight">{own ? edit(r, "followers") : <span>{count(r.followers)}</span>}<small className="muted">{r.source}</small></div></td>
            <td data-label="Avg views">{own ? edit(r, "avgViews") : <span>{count(r.avgViews)}</span>}</td>
            <td data-label="Niche">{own ? edit(r, "niche") : <span>{r.niche || "Not given"}</span>}</td>
            <td data-label="Area">{own ? edit(r, "area") : <span>{r.area || "Not given"}</span>}</td>
            <td data-label="Quote" className="wide"><div className="col tight">
              {barter ? <span>Barter, no cash</span> : open ? edit(r, "quotePaise") : <span>{r.quotePaise === null ? "No quote" : inr(r.quotePaise)}</span>}
              {!barter && r.appQuotePaise !== null && r.appQuotePaise !== r.quotePaise && <span className="err">Creator asked {inr(r.appQuotePaise)}</span>}
              {!!r.commissionPaise && <small className="muted">+ {inr(r.commissionPaise)} commission{r.paid ? " (earned)" : " (expected)"}</small>}
              {r.phone ? <small>Phone: {r.phone}</small> : r.state === "selected" ? null : <small className="muted">Contact available after Selected</small>}
            </div></td>
            <td data-label="Status" className="wide"><div className="col tight">
              <span><Badge tone={tones[r.state]}>{words[r.state]}</Badge></span>
              {r.comment && <span>Comment: {r.comment}</span>}
              {reviewing && !locked && r.decision !== "draft" && <>
                {(r.decision !== "approved" || r.state === "price_changed") && <button type="button" className="btn btn-soft btn-sm" disabled={busy} onClick={() => run(`/rows/${r.id}/review`, "PATCH", { decision: "approved", quotePaise: price }, () => "Approved.")}>Approve{!barter && price ? ` ${inr(price)}` : ""}</button>}
                {r.decision !== "rejected" && <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => run(`/rows/${r.id}/review`, "PATCH", { decision: "rejected" }, () => "Rejected.")}>Reject</button>}
                <input key={`${r.comment}-${fails}`} className="input" maxLength={500} placeholder="Add a comment" aria-label={`Comment on ${r.name}`} defaultValue={r.comment} onBlur={(e) => { if (e.target.value.trim() !== r.comment) void run(`/rows/${r.id}/review`, "PATCH", { comment: e.target.value }, () => "Comment saved."); }} />
              </>}
            </div></td>
            <td data-label="Notes" className="wide"><div className="col tight">
              {open ? edit(r, "notes") : <span>{r.notes}</span>}
              {open && <Confirm variant="ghost" danger trigger="Remove" label={`Remove ${r.name}`} title={`Remove ${r.name}?`} onConfirm={() => void run(`/rows/${r.id}`, "DELETE", undefined, () => "Removed.")}>The row is deleted from the sheet.</Confirm>}
            </div></td>
          </tr>);
        })}</tbody>
      </table>
      </div>
    )}
  </div>);
}

function AddCreator({ side, base, barter, onAdd }: { side: "creator" | "agency"; base: string; barter: boolean; onAdd: (body: unknown) => Promise<boolean> }) {
  const [handle, setHandle] = useState("");
  const [matches, setMatches] = useState<Match[]>();
  const [failed, setFailed] = useState("");
  const typed = useRef("");
  // Clears the form after an add, unless the next ID is already being typed.
  const clearAfterAdd = () => {
    const sent = typed.current;
    return (ok: boolean) => { if (ok && typed.current === sent) { typed.current = ""; setHandle(""); setMatches(undefined); } };
  };
  const find = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed("");
    api<{ items: Match[] }>(side, `${base}/lookup?instagram=${encodeURIComponent(handle)}`).then((r) => setMatches(r.items), (x: Error) => setFailed(x.message));
  };
  const clean = () => handle.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");
  return (<section className="card" aria-label="Add creator">
    <h2>Add creator</h2>
    <form className="col" onSubmit={find}>
      <label className="field"><span className="label">Instagram ID</span><input className="input" required value={handle} onChange={(e) => { typed.current = e.target.value; setHandle(e.target.value); setMatches(undefined); }} placeholder="username or profile link" /></label>
      <button type="submit" className="btn btn-secondary">Find creator</button>
    </form>
    {failed && <Alert tone="danger" title={failed} />}
    {matches?.map((m) => (<div key={m.creatorId} className="col tight">
      <p><b>{m.name}</b> · {m.niche} · {m.area} · {m.followers.toLocaleString("en-IN")} followers · {m.synced ? "Synced from Instagram" : m.checked ? "Checked by Fusio" : "Self-reported"}</p>
      <button type="button" className="btn btn-soft" onClick={() => void onAdd({ instagram: clean(), creatorId: m.creatorId }).then(clearAfterAdd())}>Add {m.name}</button>
    </div>))}
    {matches && <form className="col" onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const value = (n: string) => String(form.get(n) ?? "").trim();
      void onAdd({ instagram: clean(), name: value("name") || undefined, link: value("link"), followers: num(value("followers")), avgViews: num(value("views")), niche: value("niche"), area: value("area"), quotePaise: barter ? 0 : paise(value("quote")), notes: value("notes") }).then(clearAfterAdd());
    }}>
      <p>{matches.length ? "Not the right person? Enter their details." : "No Fusio profile found. Enter their details."}</p>
      <label className="field"><span className="label">Name</span><input className="input" name="name" required maxLength={80} /></label>
      <label className="field"><span className="label">Link (optional, https)</span><input className="input" name="link" type="url" maxLength={300} /></label>
      <label className="field"><span className="label">Followers</span><NumberField name="followers" min={0} /></label>
      <label className="field"><span className="label">Avg views</span><NumberField name="views" min={0} /></label>
      <label className="field"><span className="label">Niche</span><input className="input" name="niche" maxLength={40} /></label>
      <label className="field"><span className="label">Area</span><input className="input" name="area" maxLength={80} /></label>
      {!barter && <label className="field"><span className="label">Quote (₹)</span><NumberField name="quote" decimal min={0} /></label>}
      <label className="field"><span className="label">Notes</span><input className="input" name="notes" maxLength={500} /></label>
      <button type="submit" className="btn btn-soft">Add to sheet</button>
    </form>}
  </section>);
}
