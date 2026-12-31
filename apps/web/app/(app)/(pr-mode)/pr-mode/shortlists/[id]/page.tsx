"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../../lib/api";
import { Pending } from "../../../../load";
import { downloadShortlistCsv, loadShortlists, whatsappShare } from "../../../../../../features/pr-role/api";
import { PrGuard, RowForm, RowList, agencyText, commissionText } from "../../../../../../features/pr-role/ui";

export default function ShortlistDetail() {
  const id = useParams<{ id: string }>().id;
  const load = useCallback(() => loadShortlists().then((all) => all.find((s) => s.id === id) ?? null), [id]);
  const { data, error, reload } = useLoad(load);
  const [note, setNote] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const run = (work: () => Promise<unknown>, done: string) => {
    setBusy(true); setNote(undefined);
    work().then(() => reload()).then(() => setNote({ ok: true, text: done }),
      (e: Error) => setNote({ ok: false, text: e.message })).finally(() => setBusy(false));
  };
  return (
    <PrGuard>
      <div className="prr">
        <p><Link className="btn btn-ghost btn-sm" href="/pr-mode/shortlists">Back to shortlists</Link></p>
        {data === undefined ? <Pending noTitle error={error} retry={reload} />
          : data === null ? <EmptyState title="Shortlist not found"><p>It may have been removed, or the link is wrong.</p><Link className="btn btn-primary" href="/pr-mode/shortlists">View all shortlists</Link></EmptyState>
          : <>
            <div className="prr-head">
              <div>
                <h1>{data.title}</h1>
                <p>{agencyText(data)} · {commissionText(data)}{data.status && <> · {data.status}</>}</p>
              </div>
            </div>
            {note && <p role={note.ok ? "status" : "alert"} className={note.ok ? "done" : "msg err"}>{note.text}</p>}
            <p className="prr-note">Payment details stay hidden from the brand or agency until each creator approves sharing them. Sending asks every listed creator for that approval.</p>
            {data.rows.length > 0 && <ul className="prr-totals" aria-label="Totals">
              <li><b>{data.rows.length}</b> creators listed</li>
              {data.rows.some((r) => r.consent === "approved") && <li><b>{data.rows.filter((r) => r.consent === "approved").length}</b> approved sharing</li>}
              {data.rows.some((r) => (r.quotePaise ?? 0) > 0) && <li><b>{inr(data.rows.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0))}</b> total quotes</li>}
            </ul>}
            <div className="prr-actions">
              <button type="button" className="btn btn-primary" disabled={busy || !data.rows.length}
                onClick={() => run(() => api("creator", `/pr-role/shortlists/${data.id}/send`, "POST"), "Sent. Creators are being asked to approve sharing their payment details.")}>
                Send for consent and review
              </button>
              <button type="button" className="btn btn-outline" disabled={busy || !data.rows.length}
                onClick={() => run(() => downloadShortlistCsv(data), "CSV downloaded. Contact and payment details are included only for consented rows; other rows export with those columns blank.")}>
                Download CSV
              </button>
              {whatsappShare(data) && (
                <a className="btn btn-outline" href={whatsappShare(data)} target="_blank" rel="noreferrer">Share on WhatsApp</a>
              )}
            </div>
            {data.externalAgencyName && !whatsappShare(data) && <p className="prr-meta">Add the external agency&apos;s WhatsApp number to share this shortlist there. The CSV download works either way.</p>}
            <RowList shortlist={data} />
            <RowForm shortlistId={data.id} onDone={() => void reload()} />
          </>}
      </div>
    </PrGuard>
  );
}
