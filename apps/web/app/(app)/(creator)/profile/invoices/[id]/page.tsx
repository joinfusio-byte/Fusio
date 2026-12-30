"use client";
import Link from "next/link";
import { use, useCallback, useState } from "react";
import { ConfirmDialog } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../../lib/api";
import { Pending } from "../../../../load";
import "../../../../../../features/profile/profile.css";

type Invoice = { number: number; fromName: string; billTo: string; description: string; amountPaise: number; gstin: string | null; gstBps: number | null; gstPaise: number; totalPaise: number; issuedOn: string; cancelledAt: string | null };

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const load = useCallback(() => api<Invoice>("creator", `/me/invoices/${encodeURIComponent(id)}`), [id]);
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  if (!data) return <Pending error={error} retry={reload} />;
  const issued = new Date(data.issuedOn).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const cancel = () => { setFailed(""); void api("creator", `/me/invoices/${encodeURIComponent(id)}/cancel`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (
    <div className="tl">
      <header className="tl-hero no-print">
        <Link className="tl-back" href="/profile/invoices">Back to invoices</Link>
        <h1>Invoice <b>{data.number}</b></h1>
        <p><span className="tl-state">{data.cancelledAt ? "Cancelled" : "Ready"}</span></p>
      </header>
      <div className="tl-split">
      <section className="inv-sheet" aria-label={`Invoice ${data.number}`}>
        {data.cancelledAt && <p className="inv-cancelled">CANCELLED</p>}
        <div><h2>Invoice {data.number}</h2><p>Date: {issued}</p></div>
        <div><h3>From</h3><p>{data.fromName}{data.gstin && `\nGSTIN: ${data.gstin}`}</p></div>
        <div><h3>Bill to</h3><p>{data.billTo}</p></div>
        <table>
          <thead><tr><th scope="col">Description</th><th scope="col">Amount</th></tr></thead>
          <tbody>
            <tr><td>{data.description}</td><td>{inr(data.amountPaise)}</td></tr>
            {data.gstBps !== null && <tr><td>GST at {data.gstBps / 100}%</td><td>{inr(data.gstPaise)}</td></tr>}
            <tr className="inv-total"><th scope="row">Total</th><td>{inr(data.totalPaise)}</td></tr>
          </tbody>
        </table>
      </section>
      <div className="tl-sticky no-print">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print or save as PDF</button>
        {!data.cancelledAt && <ConfirmDialog trigger="Cancel invoice" title={`Cancel invoice ${data.number}?`} onConfirm={cancel}>It stays in your list marked Cancelled. This cannot be undone.</ConfirmDialog>}
      </div>
      </div>
      {failed && <p role="alert" className="msg err no-print">{failed}</p>}
    </div>
  );
}
