"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Alert, ButtonLink, DummyBadge, EmptyState, PageHeader } from "@fusio/ui";
import { api, inr, useLoad } from "../../../../../../lib/api";
import { isDummy } from "../../../../../../lib/dummy";
import { Pending } from "../../../../load";
import { downloadShortlistCsv, loadShortlists, whatsappShare } from "../../../../../../features/pr-role/api";
import { PrGuard, RowForm, RowList, agencyText, commissionText, words } from "../../../../../../features/pr-role/ui";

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
  const back = <p><Link className="link small" href="/pr-mode/shortlists">Back to shortlists</Link></p>;
  return (
    <PrGuard>
      <div className="page biz">
        {!data ? <>
          <PageHeader title="Shortlist">{back}</PageHeader>
          {data === undefined ? <Pending noTitle error={error} retry={reload} />
            : <EmptyState title="Shortlist not found" action={<ButtonLink href="/pr-mode/shortlists">View all shortlists</ButtonLink>}>It may have been removed, or the link is wrong.</EmptyState>}
        </> : <>
          <PageHeader title={data.title} sub={[agencyText(data), commissionText(data), data.status && words(data.status)].filter(Boolean).join(" · ")}>
            {back}{isDummy(data.id) && <p><DummyBadge /></p>}
          </PageHeader>
          {note && <Alert tone={note.ok ? "success" : "danger"} title={note.text} />}
          <Alert title="Payment details stay hidden from the brand or agency until each creator approves sharing them.">Sending asks every listed creator for that approval.</Alert>
          {data.rows.length > 0 && <ul className="stats" aria-label="Totals">
            <li className="stat"><span>Creators listed</span><b>{data.rows.length}</b></li>
            {data.rows.some((r) => r.consent === "approved") && <li className="stat"><span>Approved sharing</span><b>{data.rows.filter((r) => r.consent === "approved").length}</b></li>}
            {data.rows.some((r) => (r.quotePaise ?? 0) > 0) && <li className="stat"><span>Total quotes</span><b>{inr(data.rows.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0))}</b></li>}
          </ul>}
          {data.rows.length > 0 && <div className="row">
            <button type="button" className="btn btn-primary" disabled={busy}
              onClick={() => run(() => api("creator", `/pr-role/shortlists/${data.id}/send`, "POST"), "Sent. Creators are being asked to approve sharing their payment details.")}>
              Send for consent and review
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy}
              onClick={() => run(() => downloadShortlistCsv(data), "CSV downloaded. Contact and payment details are included only for consented rows; other rows export with those columns blank.")}>
              Download CSV
            </button>
            {whatsappShare(data) && <a className="btn btn-secondary" href={whatsappShare(data)} target="_blank" rel="noreferrer">Share on WhatsApp</a>}
          </div>}
          {data.externalAgencyName && !whatsappShare(data) && <p className="muted small">Add the external agency&apos;s WhatsApp number to share this shortlist there. The CSV download works either way.</p>}
          <div className="biz-two">
            <RowList shortlist={data} />
            <RowForm shortlistId={data.id} onDone={() => void reload()} primary={!data.rows.length} />
          </div>
        </>}
      </div>
    </PrGuard>
  );
}
