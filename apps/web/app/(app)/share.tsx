"use client";
import { ShareNetwork, X } from "@fusio/ui";
import { useRef, useState } from "react";
import { slugs } from "../../lib/campaign";

/** Our own share sheet: WhatsApp, Telegram or copy the link. */
export function ShareButton({ id, title, icon }: { id: string; title: string; icon?: boolean }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const open = () => {
    setNote("");
    // A few campaign titles have a word address instead of the id.
    setUrl(`${location.origin}/campaigns/${slugs.find((s) => s.title === title)?.slug ?? id}`);
    sheet.current?.showModal();
  };
  const copy = () => navigator.clipboard.writeText(url).then(() => setNote("Link copied."), () => setNote("Select the link above and copy it."));
  const text = `${title} - Fusio`;
  return (<>
    <button type="button" className="btn btn-outline" aria-haspopup="dialog" onClick={open}>{icon && <ShareNetwork size={16} aria-hidden />}Share</button>
    <dialog ref={sheet} className="sheet" aria-label={`Share ${title}`} onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
      <div className="sheet-body">
        <div className="grab" aria-hidden="true" />
        <div className="sheet-head">
          <h2>Share campaign</h2>
          <button type="button" className="icon-btn" aria-label="Close share options" onClick={() => sheet.current?.close()}><X size={20} aria-hidden /></button>
        </div>
        <p className="muted small">{title}</p>
        <input className="input" aria-label="Campaign link" readOnly value={url} /* Backward selection keeps the start of the link in view. */
          onFocus={(e) => e.target.setSelectionRange(0, e.target.value.length, "backward")} />
        <div className="grid g2">
          <a className="btn btn-soft" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
          <a className="btn btn-soft" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Share on Telegram</a>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy link</button>
        {note && <p role="status" className="muted small">{note}</p>}
      </div>
    </dialog>
  </>);
}
