import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

// Same control standard as components.css: var(--control) height (40px,
// 44px on touch), one centred line, labels above at the small size.
const focus = "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary";
const box = `min-h-[var(--control)] w-full min-w-0 rounded-xl border border-border-strong bg-surface px-3 py-0 text-sm leading-tight disabled:cursor-not-allowed disabled:opacity-45 aria-[invalid=true]:border-danger ${focus}`;
const label = "text-sm font-semibold leading-snug text-text-muted";

export function Textarea({ label: text, maxLength = 500, className = "", ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return <div className="grid min-w-0 content-start gap-1"><label htmlFor={id} className={label}>{text}</label>
    <textarea rows={3} {...p} id={id} maxLength={maxLength} aria-describedby={`${id}-h`} className={`${box} max-h-60 min-h-[72px] resize-none py-2 leading-normal [field-sizing:content] ${className}`} />
    <p id={`${id}-h`} className="text-sm leading-snug text-text-muted">Up to {maxLength} characters</p></div>;
}
type Choice = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string };
function choice(type: "checkbox" | "radio", { label: text, className = "", ...p }: Choice, role?: "switch") {
  return <label className={`flex min-h-[var(--control)] cursor-pointer items-center gap-2 text-sm leading-snug has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45 ${className}`}><input {...p} type={type} role={role} className={`m-0 size-5 shrink-0 accent-primary ${focus}`} /><span className="min-w-0 [overflow-wrap:break-word]">{text}</span></label>;
}
export const Checkbox = (p: Choice) => choice("checkbox", p);
export const Radio = (p: Choice) => choice("radio", p);
export const Switch = (p: Choice) => choice("checkbox", p, "switch");
export function OtpInput({ className = "", ...p }: InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <div className="grid min-w-0 content-start gap-1"><label htmlFor={id} className={label}>6-digit code</label>
    <input {...p} id={id} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className={`${box} text-center text-xl leading-none tracking-[0.5em] [text-indent:0.5em] ${className}`} /></div>;
}
