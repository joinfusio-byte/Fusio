import { useId, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const box = `w-full rounded-xl border border-border-strong bg-surface px-3 disabled:opacity-50 ${focus}`;

export function Textarea({ label, maxLength = 500, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return <div className="grid gap-1"><label htmlFor={id} className="font-semibold">{label}</label>
    <textarea rows={3} {...p} id={id} maxLength={maxLength} aria-describedby={`${id}-h`} className={`${box} py-2`} />
    <p id={`${id}-h`} className="text-sm text-text-muted">Up to {maxLength} characters</p></div>;
}
export function Select({ label, options, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: string[] }) {
  const id = useId();
  return <div className="grid gap-1"><label htmlFor={id} className="font-semibold">{label}</label>
    <select {...p} id={id} className={`${box} min-h-12`}>{options.map((o) => <option key={o}>{o}</option>)}</select></div>;
}
type Choice = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string };
function choice(type: "checkbox" | "radio", { label, ...p }: Choice, role?: "switch") {
  return <label className="flex min-h-11 items-center gap-3"><input {...p} type={type} role={role} className={`size-5 accent-primary ${focus}`} />{label}</label>;
}
export const Checkbox = (p: Choice) => choice("checkbox", p);
export const Radio = (p: Choice) => choice("radio", p);
export const Switch = (p: Choice) => choice("checkbox", p, "switch");
export function OtpInput(p: InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <div className="grid gap-1"><label htmlFor={id} className="font-semibold">6-digit code</label>
    <input {...p} id={id} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className={`${box} min-h-12 text-center text-xl tracking-[0.5em]`} /></div>;
}
