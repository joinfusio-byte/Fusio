"use client";
import { useRef, useState } from "react";
import { campaigns as samples } from "../data";

/** Our own share sheet: WhatsApp, Telegram or copy the link. */
export function ShareButton({ id, title, icon }: { id: string; title: string; icon?: boolean }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");
  const open = () => {
    setNote("");
    // A campaign named like a sample one has a word address instead of its id.
    setUrl(`${location.origin}/campaigns/${samples.find((s) => s.title === title)?.slug ?? id}`);
    sheet.current?.showModal();
  };
  const copy = () => navigator.clipboard.writeText(url).then(() => setNote("Link copied."), () => setNote("Select the link above and copy it."));
  const text = `${title} - Fusio`;
  return (<>
    <button type="button" className="btn btn-outline" aria-haspopup="dialog" onClick={open}>{icon && <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>}Share</button>
    <dialog ref={sheet} className="sheet" aria-label={`Share ${title}`} onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}>
      <div className="sheet-body">
        <div className="grab" aria-hidden="true" />
        <h2>Share campaign</h2>
        <p className="muted small">{title}</p>
        <input className="input" aria-label="Campaign link" readOnly value={url} onFocus={(e) => e.target.select()} />
        <div className="grid g2">
          <a className="btn btn-soft" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className="btn btn-soft" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Telegram</a>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy link</button>
        {note && <p role="status" className="muted small">{note}</p>}
        <button type="button" className="btn btn-ghost" onClick={() => sheet.current?.close()}>Close</button>
      </div>
    </dialog>
  </>);
}
