"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { ConfirmDialog, PageHeader } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../../lib/api";
import { Pending } from "../../../../load";
import "../../../../../../features/profile/profile.css";

type Invoice = { number: number; fromName: string; billTo: string; description: string; amountPaise: number; gstin: string | null; gstBps: number | null; gstPaise: number; totalPaise: number; issuedOn: string; cancelledAt: string | null };

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const load = useCallback(() => api<Invoice>("creator", `/me/invoices/${encodeURIComponent(id)}`), [id]);
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  // "Save as PDF" takes the file name from the page title.
  useEffect(() => { if (data) document.title = `Invoice ${data.number} - Fusio`; }, [data]);
  if (!data) return <Pending error={error} retry={reload} />;
  const issued = new Date(data.issuedOn).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const cancel = () => { setFailed(""); void api("creator", `/me/invoices/${encodeURIComponent(id)}/cancel`, "POST").then(reload, (e: Error) => setFailed(e.message)); };
  return (
    <div className="page">
      <div className="no-print">
        <PageHeader title={`Invoice ${data.number}`} sub={data.cancelledAt ? "Cancelled" : "Ready"}><Link className="link" href="/profile/invoices">Back to invoices</Link></PageHeader>
      </div>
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
      <div className="col tight no-print">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print or save as PDF</button>
        {!data.cancelledAt && <ConfirmDialog trigger="Cancel invoice" title={`Cancel invoice ${data.number}?`} onConfirm={cancel}>It stays in your list marked Cancelled. This cannot be undone.</ConfirmDialog>}
      </div>
      </div>
      {failed && <p role="alert" className="err no-print">{failed}</p>}
    </div>
  );
}
