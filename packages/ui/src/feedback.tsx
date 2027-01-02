"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { Tray as Inbox, Info, CheckCircle as Ok, WarningCircle as Warn, XCircle as Bad } from "@phosphor-icons/react/ssr";

const tones = { info: ["", Info], success: ["al-ok", Ok], warning: ["al-warn", Warn], danger: ["al-err", Bad] } as const;
export function Alert({ tone = "info", title, children, action }: { tone?: keyof typeof tones; title: string; children?: ReactNode; action?: ReactNode }) {
  const [cls, Icon] = tones[tone];
  return <div role={tone === "danger" ? "alert" : "status"} className={`alert ${cls}`}><Icon weight="fill" aria-hidden /><div><b>{title}</b>{children && <span>{children}</span>}</div>{action}</div>;
}
// The components below use the class names in feedback.css and components.css; load both with them.
export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="empty"><span className="ill"><Inbox size={26} aria-hidden /></span><h2>{title}</h2>{children && (typeof children === "string" ? <p>{children}</p> : children)}{action}</div>;
}
export function Skeleton() {
  // Shaped like the cards that are coming, so the page does not jump.
  return <div role="status" aria-label="Loading" className="skel-grid">{[0, 1, 2].map((card) => <div key={card} className="card" aria-hidden><div className="skel" style={{ height: 28, width: "40%" }} />{[90, 70, 55].map((w) => <div key={w} className="skel" style={{ height: 12, width: `${w}%` }} />)}</div>)}</div>;
}
/** Native modal dialog: the browser handles Escape, inert background and focus return. */
export function ConfirmDialog({ trigger, label, title, children, onConfirm, danger, word }: { trigger: string; label?: string; title: string; children: ReactNode; onConfirm: () => void; danger?: boolean; word?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [typed, setTyped] = useState("");
  return <>
    <button type="button" className="btn btn-secondary" aria-label={label} onClick={() => ref.current?.showModal()}>{trigger}</button>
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
        {word && <label className="field"><span className="label">Type {word} to confirm</span><input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></label>}
        <div className="modal-actions"><button type="button" className="btn btn-secondary" autoFocus onClick={() => ref.current?.close()}>Cancel</button><button type="button" className={danger ? "btn btn-danger" : "btn btn-primary"} disabled={!!word && typed !== word} onClick={() => { onConfirm(); ref.current?.close(); }}>Confirm</button></div>
      </div>
    </dialog>
  </>;
}
