"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, DummyBadge, EmptyState, NumberField, PageHeader, Textarea, type BadgeTone } from "@fusio/ui";
import { api, inr } from "../../lib/api";
import { isDummy } from "../../lib/dummy";
import { Pending, useGuest } from "../../app/(app)/load";
import { BizPending } from "../business/ui";
import { consentLabel, loadPrRequests, rupeesToPaise, usePrMode, type Shortlist } from "./api";

/** PR-mode pages need an approved PR role. Everyone else gets the request path, not a dead end. */
export function PrGuard({ children }: { children: ReactNode }) {
  const guest = useGuest();
  const { status } = usePrMode(guest === false);
  if (guest === undefined || (guest === false && !status)) return <BizPending retry={() => location.reload()} stats={false} side={false} />;
  if (guest) return <div className="page"><Pending error="Sign in first." retry={() => location.reload()} /></div>;
  if (status!.status === "approved") return <>{children}</>;
  return (
    <div className="page page-narrow">
      <PageHeader title={status!.status === "pending" ? "PR role pending approval" : "PR mode is for approved PRs"} />
      <section className="card">
        <p>{status!.status === "pending"
          ? "Fusio is reviewing your request. The Creator | PR toggle appears in the header once you are approved."
          : status!.status === "rejected"
            ? `Your last request was not approved${status!.reason ? `: ${status!.reason}` : "."} You can request again with more detail.`
            : "PR is an extra hat for approved creators: build shortlists, share them with brands and agencies, and earn commission. Request the role and Fusio will review it."}</p>
        <div className="row">
          <Link className="btn btn-primary" href="/pr-mode/request">{status!.status === "pending" ? "See your request" : "Request PR role"}</Link>
          <Link className="btn btn-ghost" href="/home">Back to Creator mode</Link>
        </div>
      </section>
    </div>
  );
}

export const commissionText = (s: Shortlist) => {
  const who = s.commissionPayer === "brand" ? "Brand pays commission" : s.commissionPayer === "creator" ? "Creator pays commission" : "Commission payer not set";
  const amount = s.commissionBps != null ? `${s.commissionBps / 100}%` : s.commissionAmountPaise != null ? inr(s.commissionAmountPaise) : "";
  return amount ? `${who} · ${amount}` : who;
};

export const agencyText = (s: Shortlist) =>
  s.externalAgencyName ? `${s.externalAgencyName} (outside Fusio)` : s.agencyName ?? "Agency not named yet";

export const words = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ");

export function ConsentBadge({ consent }: { consent: string }) {
  const tone: BadgeTone = consent === "approved" ? "success" : consent === "declined" || consent === "rejected" ? "danger" : "info";
  return <Badge tone={tone}>{consentLabel(consent)}</Badge>;
}

export function Instagram({ handle }: { handle: string }) {
  return <a className="link" href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noreferrer">@{handle}</a>;
}

/** Create a shortlist: a Fusio agency, or an external agency reached on WhatsApp. */
export function ShortlistForm({ onDone }: { onDone?: (id?: string) => void }) {
  const router = useRouter();
  const [outside, setOutside] = useState(false);
  const [payer, setPayer] = useState<"creator" | "brand">("brand");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  return (
    <form className="card" onSubmit={(e) => {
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
      {failed && <Alert tone="danger" title={failed} />}
      <label className="field"><span className="label">Title</span><input className="input" name="title" required maxLength={120} placeholder="e.g. Diwali food creators, Coimbatore" /></label>
      <div className="field">
        <span className="label">Who is this shortlist for?</span>
        <div className="seg block" role="group" aria-label="Who is this shortlist for?">
          <button type="button" aria-pressed={!outside} onClick={() => setOutside(false)}>On Fusio</button>
          <button type="button" aria-pressed={outside} onClick={() => setOutside(true)}>Outside (WhatsApp)</button>
        </div>
      </div>
      {outside ? <>
        <label className="field"><span className="label">Agency name</span><input className="input" name="externalAgencyName" required maxLength={120} /></label>
        <label className="field"><span className="label">Agency WhatsApp number</span><input className="input" name="externalWhatsapp" required inputMode="tel" autoComplete="tel" placeholder="+91 " /><span className="hint">You will share the shortlist to this number on WhatsApp. Payment details are never included.</span></label>
      </> : (
        <label className="field"><span className="label">Agency ID (optional)</span><input className="input" name="agencyId" maxLength={80} placeholder="Leave blank to decide later" /><span className="hint">If the agency gave you their Fusio agency ID, paste it here.</span></label>
      )}
      <div className="field">
        <span className="label">Who pays your commission?</span>
        <div className="seg block" role="group" aria-label="Who pays your commission?">
          <button type="button" aria-pressed={payer === "brand"} onClick={() => setPayer("brand")}>Brand pays</button>
          <button type="button" aria-pressed={payer === "creator"} onClick={() => setPayer("creator")}>Creator pays</button>
        </div>
      </div>
      <label className="field"><span className="label">Commission % (optional)</span><NumberField name="commissionPercent" decimal min={0} max={100} placeholder="e.g. 10" /></label>
      <label className="field"><span className="label">Or flat commission ₹ (optional)</span><NumberField name="commissionRupees" min={0} placeholder="Used only if % is blank" /></label>
      <p className="muted small">Each creator approves before their payment details are shared with the brand or agency. Until then, payment details stay hidden.</p>
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Creating" : "Create shortlist"}</button>
    </form>
  );
}

/** Add one creator row. Creator supplies payment details only when approving consent. */
export function RowForm({ shortlistId, onDone, primary = true }: { shortlistId: string; onDone: () => void; primary?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [quote, setQuote] = useState("");
  const [added, setAdded] = useState("");
  return (
    <form className="card" onSubmit={(e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const text = (n: string) => String(f.get(n) ?? "").trim();
      setBusy(true); setFailed(""); setAdded("");
      api("creator", `/pr-role/shortlists/${shortlistId}/rows`, "POST", {
        instagram: text("instagram"),
        quotePaise: rupeesToPaise(quote) ?? 0,
      }).then(() => { form.reset(); setQuote(""); setBusy(false); setAdded("Creator added."); onDone(); }, (x: Error) => { setFailed(x.message); setBusy(false); });
    }}>
      <h2>Add a creator</h2>
      {failed && <Alert tone="danger" title={failed} />}
      {added && <Alert tone="success" title={added} />}
      <label className="field"><span className="label">Creator’s Instagram username</span><input className="input" name="instagram" required maxLength={31} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="@username" /><span className="hint">Only creators with a verified Instagram can be added. The creator gets a consent request and adds their own payment details only if they approve.</span></label>
      <label className="field"><span className="label">Quote ₹</span><NumberField min={0} required value={quote} onChange={setQuote} /></label>
      <button type="submit" className={primary ? "btn btn-primary" : "btn btn-secondary"} disabled={busy} aria-busy={busy}>{busy ? "Adding" : "Add creator"}</button>
    </form>
  );
}

export function RowList({ shortlist }: { shortlist: Shortlist }) {
  if (!shortlist.rows.length) return <EmptyState title="No creators yet">Add the first creator with the form here. Their payment details stay hidden until they approve sharing.</EmptyState>;
  return (
    <div className="col">
      {shortlist.rows.map((r) => (
        <article key={r.id} className="card">
          <div className="row between"><ConsentBadge consent={r.consent} />{isDummy(r.creatorId) && <DummyBadge />}</div>
          <div className="col tight">
            <h3>{r.name}</h3>
            {r.instagram && <p><Instagram handle={r.instagram} /></p>}
            <p className="muted small">{r.quotePaise != null ? `Quote ${inr(r.quotePaise)}` : "No quote yet"}</p>
          </div>
          {r.consent === "approved" && r.paymentDetails ? <p className="small">Payment details: {r.paymentDetails}</p>
            : r.consent !== "approved" && <p className="muted small">Payment details hidden until the creator approves sharing them.</p>}
        </article>
      ))}
    </div>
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
    <div className="col">
      {failed && <Alert tone="danger" title={failed} />}
      {!items.length && <EmptyState title="No PR requests">When a creator requests the PR role, it will wait here for approval.</EmptyState>}
      <div className="biz-grid">
        {items.map((q) => (
          <article key={q.id} className="card">
            <div className="row between">
              <Badge tone={q.status === "approved" ? "success" : q.status === "rejected" ? "danger" : "info"}>{q.status === "approved" ? "Approved" : q.status === "rejected" ? "Rejected" : "Waiting for approval"}</Badge>
              {isDummy(q.id) && <DummyBadge />}
            </div>
            <h2>{q.name}</h2>
            <p className="muted small">{[q.email, q.instagram && `@${q.instagram}`, q.whatsapp && `WhatsApp ${q.whatsapp}`, q.createdAt && new Date(q.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })].filter(Boolean).join(" · ")}</p>
            {q.justification && <p><b>Why PR:</b> {q.justification}</p>}
            {q.agenciesWorked && <p><b>Agencies worked with:</b> {q.agenciesWorked}</p>}
            {q.reason && <p className="muted small">Reason given: {q.reason}</p>}
            {q.status === "pending" && <>
              <div className="row">
                <button type="button" className="btn btn-primary btn-sm" disabled={busy === q.id} onClick={() => review(q.id, "approved")}>Approve PR role</button>
              </div>
              <form className="col tight" onSubmit={(e) => { e.preventDefault(); review(q.id, "rejected", String(new FormData(e.currentTarget).get("reason") ?? "").trim()); }}>
                <Textarea label="Reject reason" name="reason" required maxLength={500} rows={2} />
                <div className="row"><button type="submit" className="btn btn-secondary btn-sm" disabled={busy === q.id}>Reject</button></div>
              </form>
            </>}
          </article>
        ))}
      </div>
    </div>
  );
}
