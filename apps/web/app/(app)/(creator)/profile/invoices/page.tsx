"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { NumberField, ReceiptText, Select, Textarea } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { NeedsProfile } from "../tools";
import "../../../../../features/profile/profile.css";

type Item = { id: string; number: number; billTo: string; totalPaise: number; issuedOn: string; cancelledAt: string | null };
type From = { applicationId: string; billTo: string; title: string; description: string; amountPaise: number };
const load = () => api<{ items: Item[]; from: From[] }>("creator", "/me/invoices").catch((e: Error & { code?: string }) => {
  if (e.code === "PROFILE_REQUIRED") return { items: [] as Item[], from: [] as From[], needsProfile: true };
  throw e;
});
const empty = { applicationId: "", billTo: "", description: "", amount: "", gstin: "", gst: "" };

export default function Invoices() {
  const router = useRouter();
  const { data, error, reload } = useLoad(load);
  const [f, setF] = useState(empty);
  const [failed, setFailed] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  if (!data) return <Pending error={error} retry={reload} />;
  if ("needsProfile" in data) return <NeedsProfile title="Invoices" />;
  const set = (key: keyof typeof empty) => (value: string) => setF((now) => ({ ...now, [key]: value }));
  const fill = (id: string) => {
    const work = data.from.find((w) => w.applicationId === id);
    setF((now) => ({ ...now, applicationId: id, ...(work ? { billTo: work.billTo, description: work.description, amount: String(work.amountPaise / 100) } : {}) }));
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFailed("");
    setBusy(true);
    const gstin = f.gstin.trim();
    api<{ id: string }>("creator", "/me/invoices", "POST", {
      ...(f.applicationId ? { applicationId: f.applicationId } : {}), billTo: f.billTo, description: f.description, amountPaise: Math.round(Number(f.amount) * 100),
      // GST is left out unless a GSTIN is entered.
      ...(gstin ? { gstin, ...(Number(f.gst) ? { gstBps: Math.round(Number(f.gst) * 100) } : {}) } : {}),
    }).then((made) => router.push(`/profile/invoices/${made.id}`), (x: Error & { fields?: Record<string, string> }) => {
      setFailed(Object.values(x.fields ?? {})[0] ?? x.message);
      setBusy(false);
    });
  };
  // With no invoices yet, the form waits for the Create button.
  const none = !data.items.length;
  return (
    <div className="tl">
      <Link className="tl-back" href="/profile">Back to profile</Link>
      <header className="tl-hero">
        <h1>Your <b>invoices</b></h1>
        {!none && <a className="btn btn-primary" href="#new-invoice">Create invoice</a>}
      </header>
      <div className={none ? "tl-one" : "tl-split"}>
      {!(none && open) && <section aria-label="Your invoices">
      {none && <div className="card tl-empty">
        <span aria-hidden><ReceiptText size={24} /></span>
        <h2>No invoices yet</h2>
        <p>Make your first one and save it as PDF.</p>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>Create invoice</button>
      </div>}
      {data.items.length > 0 && <table className="fl-table">
        <thead><tr><th scope="col">Invoice</th><th scope="col">Billed to</th><th scope="col">Total</th><th scope="col">Status</th></tr></thead>
        <tbody>{data.items.map((i) => (
          <tr key={i.id}>
            <th scope="row"><Link className="tl-link" href={`/profile/invoices/${i.id}`}>Invoice {i.number}</Link></th>
            <td>{i.billTo.split("\n")[0]}</td>
            <td>{inr(i.totalPaise)}</td>
            <td><span className="tl-state">{i.cancelledAt ? "Cancelled" : "Ready"}</span></td>
          </tr>))}</tbody>
      </table>}
      </section>}
      {(!none || open) && <form id="new-invoice" className="card col" onSubmit={submit}>
        <h2>Create an invoice</h2>
        <p className="tl-muted">It cannot be edited after you make it. You can cancel it and make another. Fusio does not collect or track the payment.</p>
        {data.from.length > 0 && <Select label="Fill from a campaign (optional)" value={f.applicationId} onChange={fill} options={[["", "None"], ...data.from.map((w) => [w.applicationId, `${w.billTo}: ${w.title}`] as const)]} />}
        <Textarea label="Bill to (brand name and address)" maxLength={200} required value={f.billTo} onChange={(e) => set("billTo")(e.target.value)} />
        <Textarea label="What the invoice is for" maxLength={500} required value={f.description} onChange={(e) => set("description")(e.target.value)} />
        <label>Amount (₹, before any GST)<NumberField value={f.amount} onChange={set("amount")} min={1} max={20000000} decimal required /></label>
        <label>Your GSTIN (only if you are registered)<input className="input" maxLength={15} autoCapitalize="characters" value={f.gstin} onChange={(e) => set("gstin")(e.target.value.toUpperCase())} /></label>
        {f.gstin.trim() && <label>GST % (optional)<NumberField value={f.gst} onChange={set("gst")} min={0} max={40} decimal /></label>}
        {failed && <p role="alert" className="msg err">{failed}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Creating" : "Create invoice"}</button>
      </form>}
      </div>
    </div>
  );
}
