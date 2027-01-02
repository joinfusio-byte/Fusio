import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

// Labels above, 52px controls, 16 radius, violet focus. Styles in components.css.
export function Textarea({ label: text, maxLength = 500, hint, className = "", ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>{text}</label>
    <textarea rows={4} {...p} id={id} maxLength={maxLength} aria-describedby={`${id}-h`} className={`input ${className}`} />
    <p id={`${id}-h`} className="hint">{hint ?? `Up to ${maxLength} characters`}</p></div>;
}
type Choice = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string };
function choice(type: "checkbox" | "radio", { label: text, className = "", ...p }: Choice, role?: "switch") {
  return <label className={`${role === "switch" ? "switch" : "check"} ${className}`}><input {...p} type={type} role={role} /><span>{text}</span></label>;
}
export const Checkbox = (p: Choice) => choice("checkbox", p);
export const Radio = (p: Choice) => choice("radio", p);
export const Switch = (p: Choice) => choice("checkbox", p, "switch");
export function OtpInput({ className = "", ...p }: InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>6-digit code</label>
    <input {...p} id={id} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className={`input otp ${className}`} /></div>;
}
