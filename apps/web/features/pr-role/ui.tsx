"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { EmptyState } from "@fusio/ui";
import { api, inr } from "../../lib/api";
import { Pending, useGuest } from "../../app/(app)/load";
import { loadPrRequests, rupeesToPaise, usePrMode, type Shortlist } from "./api";
import "./pr-role.css";

/** PR-mode pages need an approved PR role. Everyone else gets the request path, not a dead end. */
export function PrGuard({ children }: { children: ReactNode }) {
  const guest = useGuest();
  const { status } = usePrMode(guest === false);
  if (guest === undefined || (guest === false && !status)) return <Pending retry={() => location.reload()} />;
  if (guest) return <Pending error="Sign in first." retry={() => location.reload()} />;
  if (status!.status === "approved") return <>{children}</>;
  return (
    <section className="card col gate">
      <h1>{status!.status === "pending" ? "PR role pending approval" : "PR mode is for approved PRs"}</h1>
      <p>{status!.status === "pending"
        ? "Fusio is reviewing your request. The Creator | PR toggle appears in the header once you are approved."
        : status!.status === "rejected"
          ? `Your last request was not approved${status!.reason ? `: ${status!.reason}` : "."} You can request again with more detail.`
          : "PR is an extra hat for approved creators: build shortlists, share them with brands and agencies, and earn commission. Request the role and Fusio will review it."}</p>
      <Link className="btn btn-primary" href="/pr-mode/request">{status!.status === "pending" ? "See your request" : "Request PR role"}</Link>
      <Link className="btn btn-ghost" href="/home">Back to Creator mode</Link>
    </section>
  );
}

export const commissionText = (s: Shortlist) => {
  const who = s.commissionPayer === "brand" ? "Brand pays commission" : s.commissionPayer === "creator" ? "Creator pays commission" : "Commission payer not set";
  const amount = s.commissionBps != null ? `${s.commissionBps / 100}%` : s.commissionAmountPaise != null ? inr(s.commissionAmountPaise) : "";
  return amount ? `${who} · ${amount}` : who;
};

export const agencyText = (s: Shortlist) =>
  s.externalAgencyName ? `${s.externalAgencyName} (outside Fusio)` : s.agencyName ?? "Agency not named yet";

/** Create a shortlist: a Fusio agency, or an external agency reached on WhatsApp. */
export function ShortlistForm({ onDone }: { onDone?: (id?: string) => void }) {
  const router = useRouter();
  const [outside, setOutside] = useState(false);
  const [payer, setPayer] = useState<"creator" | "brand">("brand");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  return (
    <form className="card col prr-form" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const text = (n: string) => String(f.get(n) ?? "").trim();
      const percent = text("commissionPercent");
      const flat = rupeesToPaise(text("commissionRupees"));
      setBusy(true); setFailed("");
      api<{ id?: string }>("creator", "/pr-role/shortlists", "POST", {
        title: text("title"),
        ...(outside
          ? { externalAgencyName: text("externalAgencyName"), externalWhatsapp: text("externalWhatsapp") }
          : text("agencyId") ? { agencyId: text("agencyId") } : {}),
        commissionPayer: payer,
        ...(percent ? { commissionBps: Math.round(Number(percent) * 100) } : flat != null ? { commissionAmountPaise: flat } : {}),
      }).then((r) => { if (onDone) onDone(r?.id); else router.push(r?.id ? `/pr-mode/shortlists/${r.id}` : "/pr-mode/shortlists"); },
        (x: Error) => { setFailed(x.message); setBusy(false); });
    }}>
      <h2>New shortlist</h2>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <label>Title<input className="input" name="title" required maxLength={120} placeholder="e.g. Diwali food creators, Coimbatore" /></label>
      <div className="prr-seg" role="group" aria-label="Who is this shortlist for?">
        <button type="button" aria-pressed={!outside} onClick={() => setOutside(false)}>Agency on Fusio</button>
        <button type="button" aria-pressed={outside} onClick={() => setOutside(true)}>External agency (WhatsApp)</button>
      </div>
      {outside ? <>
        <label>Agency name<input className="input" name="externalAgencyName" required maxLength={120} /></label>
        <label>Agency WhatsApp number<input className="input" name="externalWhatsapp" required inputMode="tel" autoComplete="tel" placeholder="+91 …" /><small>You will share the shortlist to this number on WhatsApp. Payment details are never included.</small></label>
      </> : (
        <label>Agency ID (optional)<input className="input" name="agencyId" maxLength={80} placeholder="Leave blank to decide later" /><small>If the agency gave you their Fusio agency ID, paste it here.</small></label>
      )}
      <div className="prr-seg" role="group" aria-label="Who pays your commission?">
        <button type="button" aria-pressed={payer === "brand"} onClick={() => setPayer("brand")}>Brand pays commission</button>
        <button type="button" aria-pressed={payer === "creator"} onClick={() => setPayer("creator")}>Creator pays commission</button>
      </div>
      <label>Commission % (optional)<input className="input" name="commissionPercent" type="number" min="0" max="100" step="0.01" placeholder="e.g. 10" /></label>
      <label>Or flat commission ₹ (optional)<input className="input" name="commissionRupees" type="number" min="0" step="1" placeholder="Used only if % is blank" /></label>
      <p className="prr-note">Each creator approves before their payment details are shared with the brand or agency. Until then, payment details stay hidden.</p>
      <button className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Creating" : "Create shortlist"}</button>
    </form>
  );
}

/** Add one creator row. Creator supplies payment details only when approving consent. */
export function RowForm({ shortlistId, onDone }: { shortlistId: string; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  return (
    <form className="card col prr-form" onSubmit={(e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const text = (n: string) => String(f.get(n) ?? "").trim();
      setBusy(true); setFailed("");
      api("creator", `/pr-role/shortlists/${shortlistId}/rows`, "POST", {
        creatorId: text("creatorId"),
        quotePaise: rupeesToPaise(text("quote")) ?? 0,
      }).then(() => { form.reset(); setBusy(false); onDone(); }, (x: Error) => { setFailed(x.message); setBusy(false); });
    }}>
      <h2>Add a creator</h2>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <label>Fusio creator ID<input className="input" name="creatorId" required maxLength={80} placeholder="Creator account ID from Creators search" /><small>The creator gets a consent request and adds their own payment details only if they approve.</small></label>
      <label>Quote ₹<input className="input" name="quote" type="number" min="0" step="1" required /></label>
      <button className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Adding" : "Add creator"}</button>
    </form>
  );
}

export function RowList({ shortlist }: { shortlist: Shortlist }) {
  if (!shortlist.rows.length) return <EmptyState title="No creators yet"><p>Add the first creator below. Their payment details stay hidden until they approve sharing.</p></EmptyState>;
  return (
    <ul className="prr-rows">
      {shortlist.rows.map((r) => (
        <li key={r.id} className="prr-row">
          <div className="prr-row-head">
            <b>{r.name}{r.instagram && <> · <a href={`https://www.instagram.com/${r.instagram}/`} target="_blank" rel="noreferrer">@{r.instagram}</a></>}</b>
          </div>
          <span className="prr-meta">{r.quotePaise != null ? `Quote ${inr(r.quotePaise)}` : "No quote yet"}</span>
          <span className="prr-consent">{r.consent === "approved"
            ? "Creator approved sharing payment details."
            : r.consent === "declined" || r.consent === "rejected"
              ? "Creator declined sharing payment details."
              : "Waiting for creator approval to share payment details."}</span>
          {r.consent === "approved" && r.paymentDetails && <span>Payment details: {r.paymentDetails}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Admin PR queue: approve or reject creator requests for the PR role. */
export function AdminPrQueue({ onCount }: { onCount?: (pending: number) => void }) {
  const [state, setState] = useState<{ items?: Awaited<ReturnType<typeof loadPrRequests>>; error?: string }>();
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState("");
  const reload = () => loadPrRequests().then((items) => {
    setState({ items });
    const pending = items.filter((x) => x.status === "pending").length;
    onCount?.(pending);
    dispatchEvent(new CustomEvent("fusio-counts", { detail: { prRequests: pending } }));
  }, (e: Error) => setState({ error: e.message }));
  useEffect(() => { void reload(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!state) return <Pending noTitle retry={() => void reload()} />;
  if (state.error) return <Pending noTitle error={state.error} retry={() => void reload()} />;
  const items = state.items!;
  const review = (id: string, decision: "approved" | "rejected", reason?: string) => {
    setBusy(id); setFailed("");
    api("admin", `/pr-role/admin/requests/${id}/review`, "POST", { decision, ...(reason ? { reason } : {}) })
      .then(reload, (e: Error) => setFailed(e.message)).finally(() => setBusy(""));
  };
  return (
    <div className="prr">
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!items.length && <EmptyState title="No PR requests"><p>When a creator requests the PR role, it will wait here for approval.</p></EmptyState>}
      <div className="prr-grid">
        {items.map((q) => (
          <article key={q.id} className="card prr-card">
            <div className="prr-row-head"><h2>{q.name}</h2><span className="prr-meta">{q.status === "approved" ? "Approved" : q.status === "rejected" ? "Rejected" : "Waiting for approval"}</span></div>
            <p className="prr-meta">{[q.email, q.instagram && `@${q.instagram}`, q.whatsapp && `WhatsApp ${q.whatsapp}`, q.createdAt && new Date(q.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(" · ")}</p>
            {q.justification && <p><b>Why PR:</b> {q.justification}</p>}
            {q.agenciesWorked && <p><b>Agencies worked with:</b> {q.agenciesWorked}</p>}
            {q.reason && <p className="prr-meta">Reason given: {q.reason}</p>}
            {q.status === "pending" && <>
              <div className="prr-actions">
                <button type="button" className="btn btn-primary btn-sm" disabled={busy === q.id} onClick={() => review(q.id, "approved")}>Approve PR role</button>
              </div>
              <form className="row" onSubmit={(e) => { e.preventDefault(); review(q.id, "rejected", String(new FormData(e.currentTarget).get("reason") ?? "").trim()); }}>
                <label>Reject reason<input className="input" name="reason" required maxLength={500} /></label>
                <button className="btn btn-outline btn-sm" disabled={busy === q.id}>Reject</button>
              </form>
            </>}
          </article>
        ))}
      </div>
    </div>
  );
}
