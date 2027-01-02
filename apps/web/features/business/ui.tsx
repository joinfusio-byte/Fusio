"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Alert, X, steps } from "@fusio/ui";
import { deriveStep } from "@fusio/types/steps";
import { Pending, useGuest } from "../../app/(app)/load";
import "./biz.css";
import { inr } from "../../lib/format";

/* Local building blocks for the brand and agency screens. They only arrange the
   global primitives in packages/ui; no colours, radii or button looks live here. */

const cx = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(" ");

/** True at desktop width (1024 and up). Undefined until the browser has answered. */
export function useWide(query = "(min-width: 1024px)") {
  const [wide, setWide] = useState<boolean>();
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setWide(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, [query]);
  return wide;
}

/** Skeleton shaped like a business screen: title, a stats row and the main panel. */
export function BizSkeleton({ stats = true, side = true }: { stats?: boolean; side?: boolean }) {
  return (
    <div className="page biz" role="status" aria-label="Loading">
      <div className="col tight" aria-hidden><div className="skel" style={{ height: 36, width: "min(320px, 70%)" }} /><div className="skel" style={{ height: 14, width: "min(420px, 90%)" }} /></div>
      {stats && <div className="stats" aria-hidden>{[0, 1, 2, 3].map((i) => <div key={i} className="stat"><div className="skel" style={{ height: 12, width: "50%" }} /><div className="skel" style={{ height: 28, width: "40%" }} /></div>)}</div>}
      <div className={side ? "w3" : "col"} aria-hidden>
        <div className="card">{[80, 100, 100, 100, 60].map((w, i) => <div key={i} className="skel" style={{ height: i ? 48 : 20, width: `${w}%` }} />)}</div>
        {side && <div className="card">{[60, 90, 70].map((w) => <div key={w} className="skel" style={{ height: 16, width: `${w}%` }} />)}</div>}
      </div>
    </div>
  );
}

/** Loading, signed-out gate or load error with Try again. */
export function BizPending({ error, retry, title, stats, side }: { error?: string; retry: () => void; title?: string; stats?: boolean; side?: boolean }) {
  const guest = useGuest();
  if (!error || guest === undefined) return <BizSkeleton stats={stats} side={side} />;
  if (guest) return <div className="page"><Pending error={error} retry={retry} /></div>;
  return (
    <div className="page page-narrow">
      {title && <header className="page-head"><div><h1>{title}</h1></div></header>}
      <Alert tone="danger" title="This did not load" action={<button type="button" className="btn btn-secondary btn-sm" onClick={retry}>Try again</button>}>{error}</Alert>
    </div>
  );
}

/** Save and action results. Success is a polite status, failure an alert. */
export function Notice({ result, onClose }: { result?: { ok: boolean; text: string }; onClose?: () => void }) {
  if (!result) return null;
  return <Alert tone={result.ok ? "success" : "danger"} title={result.text} action={onClose && <button type="button" className="btn btn-ghost btn-xs" onClick={onClose}>Dismiss</button>} />;
}

/** Bottom sheet on phones, centred dialog on desktop (fx-sheet in components.css). */
export function Sheet({ open, onOpenChange, title, children, footer }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fx-overlay" />
        <Dialog.Content className="fx-sheet" aria-describedby={undefined}>
          <div className="sheet-head"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="icon-btn" aria-label="Close"><X aria-hidden /></Dialog.Close></div>
          {children}
          {footer && <div className="sheet-actions">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type Variant = "primary" | "secondary" | "soft" | "ghost" | "danger-soft";
/** Confirm before an action that cannot be undone. Native modal dialog, like ConfirmDialog in
 *  @fusio/ui, with a choice of trigger look and a disabled state that says why. */
export function Confirm({ trigger, title, children, onConfirm, variant = "secondary", size = "sm", danger, disabled, describedBy, label }: { trigger: string; title: string; children: ReactNode; onConfirm: () => void; variant?: Variant; size?: "sm" | "md" | "xs"; danger?: boolean; disabled?: boolean; describedBy?: string; label?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return <>
    <button type="button" className={cx("btn", `btn-${variant}`, size !== "md" && `btn-${size}`)} disabled={disabled} aria-describedby={describedBy} aria-label={label} onClick={() => ref.current?.showModal()}>{trigger}</button>
    <dialog ref={ref} aria-labelledby={id} className="modal"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        if (e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) e.currentTarget.close();
      }}>
      <div className="col"><h2 id={id}>{title}</h2><p className="muted">{children}</p>
        <div className="modal-actions"><button type="button" className="btn btn-secondary" autoFocus onClick={() => ref.current?.close()}>Cancel</button><button type="button" className={danger ? "btn btn-danger" : "btn btn-primary"} onClick={() => { onConfirm(); ref.current?.close(); }}>Confirm</button></div>
      </div>
    </dialog>
  </>;
}

/** Thread step (1 to 8, docs/03 section 8) for an application. The shared type counts from
 *  Applied, the thread from Posted, so Applied and Shortlisted both sit on step 2. */
export function appStep(a: Parameters<typeof deriveStep>[0]) {
  const s = deriveStep(a);
  return { ...s, at: s.kind === "exit" ? 2 : Math.max(s.step, 2), ended: s.kind === "exit" };
}

/** The eight steps with how many collaborations sit on each. `null` means not known. */
export function StepCounts({ counts, label = "Collaborations by step" }: { counts: (number | null)[]; label?: string }) {
  const furthest = counts.reduce<number>((at, n, i) => (n ? i + 1 : at), 0);
  return (
    <ol className="biz-steps" aria-label={label}>
      {steps.map((name, i) => {
        const n = counts[i];
        return (
          <li key={name} className={cx(n ? "on" : undefined, i + 1 <= furthest && "reached")}>
            <i aria-hidden />
            <b className="num">{n ?? "-"}</b>
            <span><span className="biz-step-n">{i + 1}</span> {name}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Indian rupee text for a whole-rupee amount. */
export const rupees = (value: number) => inr(Math.round(value) * 100);
