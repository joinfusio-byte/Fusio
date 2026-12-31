"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { Tray as Inbox } from "@phosphor-icons/react/ssr";

const tones = { info: "border-primary", success: "border-success", warning: "border-warning", danger: "border-danger" };
export function Alert({ tone = "info", title, children }: { tone?: keyof typeof tones; title: string; children: ReactNode }) {
  return <div role={tone === "danger" ? "alert" : "status"} className={`grid min-w-0 content-start gap-1 rounded-2xl border-l-4 bg-surface p-4 text-sm leading-normal [overflow-wrap:anywhere] ${tones[tone]}`}><b className="leading-snug">{title}</b><p className="text-text-muted">{children}</p></div>;
}
// The components below use the class names in feedback.css and components.css; load both with them.
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="card empty"><span className="ill"><Inbox size={26} aria-hidden /></span><h2>{title}</h2>{children}</div>;
}
export function Skeleton() {
  // Shaped like the cards that are coming, so the page does not jump.
  return <div role="status" aria-label="Loading" className="skel-grid">{[0, 1, 2].map((card) => <div key={card} className="card col" aria-hidden><div className="skel" style={{ height: 132 }} />{[55, 90, 70].map((w) => <div key={w} className="skel" style={{ height: 12, width: `${w}%` }} />)}</div>)}</div>;
}
/** Native modal dialog: the browser handles Escape, inert background and focus return. */
export function ConfirmDialog({ trigger, label, title, children, onConfirm, danger, word }: { trigger: string; label?: string; title: string; children: ReactNode; onConfirm: () => void; danger?: boolean; word?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [typed, setTyped] = useState("");
  return <>
    <button type="button" className="btn btn-outline" aria-label={label} onClick={() => ref.current?.showModal()}>{trigger}</button>
    <dialog ref={ref} aria-labelledby={id} className="modal" onClose={() => setTyped("")}
      onClick={(e) => {
        // A press outside the box lands on the dialog itself; its own padding does not count.
        const box = e.currentTarget.getBoundingClientRect();
        if (e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) e.currentTarget.close();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const all = e.currentTarget.querySelectorAll<HTMLElement>("input, button:not(:disabled)");
        const first = all[0], last = all[all.length - 1];
        if (document.activeElement === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first)?.focus(); }
      }}>
      <div className="col"><h2 id={id}>{title}</h2><p className="muted">{children}</p>
        {word && <label className="grid content-start gap-1 text-sm font-semibold leading-snug text-text-muted">Type {word} to confirm<input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></label>}
        <div className="row modal-actions"><button type="button" className="btn btn-outline" autoFocus onClick={() => ref.current?.close()}>Cancel</button><button type="button" className={danger ? "btn btn-danger" : "btn btn-primary"} disabled={!!word && typed !== word} onClick={() => { onConfirm(); ref.current?.close(); }}>Confirm</button></div>
      </div>
    </dialog>
  </>;
}
