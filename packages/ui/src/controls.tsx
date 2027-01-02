"use client";
// Themed replacements for the browser's own controls. Styles are in controls.css.
import { useCallback, useEffect, useId, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { CalendarDots as CalendarDays, Check, CaretDown as ChevronDown, CaretLeft as ChevronLeft, CaretRight as ChevronRight, Star, UploadSimple as Upload } from "@phosphor-icons/react/ssr";

/** A panel in the browser's top layer, so it is never cut off, including inside a sheet. */
function usePopover(anchor: RefObject<HTMLElement | null>, minWidth = 0) {
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const place = useCallback(() => {
    const el = panel.current, from = anchor.current?.getBoundingClientRect();
    if (!el || !from) return;
    const width = Math.min(Math.max(from.width, minWidth), window.innerWidth - 16);
    el.style.width = `${width}px`;
    el.style.left = `${Math.max(8, Math.min(from.left, window.innerWidth - width - 8))}px`;
    const below = window.innerHeight - from.bottom - 12, above = from.top - 12;
    const up = below < Math.min(el.scrollHeight, 280) && above > below;
    el.style.maxHeight = `${Math.min(up ? above : below, 360)}px`;
    el.style.top = up ? "auto" : `${from.bottom + 4}px`;
    el.style.bottom = up ? `${window.innerHeight - from.top + 4}px` : "auto";
  }, [anchor, minWidth]);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const toggled = (e: Event) => {
      const now = (e as ToggleEvent).newState === "open";
      setOpen(now);
      if (!now) return;
      place();
      el.querySelector<HTMLElement>("[data-current]")?.focus();
    };
    el.addEventListener("toggle", toggled);
    return () => el.removeEventListener("toggle", toggled);
  }, [place]);
  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open, place]);
  const show = () => panel.current?.showPopover();
  const hide = () => { panel.current?.hidePopover(); anchor.current?.focus(); };
  return { panel, open, show, hide };
}

type Option = string | number | readonly [string | number, string];
type SelectProps = { label?: string; "aria-label"?: string; options: readonly Option[]; value?: string | number; defaultValue?: string | number | null; onChange?: (value: string) => void; name?: string; placeholder?: string; disabled?: boolean };

export function Select({ label, options, value, defaultValue, onChange, name, placeholder = "Choose", disabled, ...rest }: SelectProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const { panel, open, show, hide } = usePopover(trigger);
  const list = options.map((o): [string, string] => (typeof o === "object" ? [String(o[0]), o[1]] : [String(o), String(o)]));
  // Without a starting value the first choice is taken, as a browser list does.
  const [own, setOwn] = useState(() => String(defaultValue ?? list[0]?.[0] ?? ""));
  const current = value === undefined ? own : String(value);
  const text = list.find(([v]) => v === current)?.[1];
  const pick = (v: string) => { setOwn(v); hide(); if (v !== current) onChange?.(v); };

  function keys(e: KeyboardEvent<HTMLDivElement>) {
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=option]")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (e.key === "ArrowDown") next = Math.min(at + 1, items.length - 1);
    else if (e.key === "ArrowUp") next = Math.max(at - 1, 0);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else if (e.key === "Tab") return hide();
    else if (e.key.length === 1 && e.key !== " ") {
      const after = [...items.slice(at + 1), ...items.slice(0, at + 1)];
      next = items.indexOf(after.find((i) => i.textContent?.toLowerCase().startsWith(e.key.toLowerCase()))!);
    }
    if (next < 0) return;
    e.preventDefault();
    items[next]?.focus();
  }

  return (
    <div className="fx">
      {label && <span className="fx-label" id={`${id}-l`}>{label}</span>}
      <button ref={trigger} type="button" role="combobox" className="input fx-trigger" disabled={disabled} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} popoverTarget={`${id}-list`}
        aria-label={label ? undefined : rest["aria-label"]} aria-labelledby={label ? `${id}-l` : undefined} title={text}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } }}>
        <span className={text === undefined ? "fx-placeholder" : undefined}>{text ?? placeholder}</span><ChevronDown size={18} aria-hidden />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      <div ref={panel} id={`${id}-list`} popover="auto" role="listbox" aria-label={label ?? rest["aria-label"]} className="fx-pop" onKeyDown={keys}>
        {list.map(([v, t], i) => (
          <button key={v} type="button" role="option" tabIndex={-1} aria-selected={v === current} data-current={v === current || (text === undefined && i === 0) ? "" : undefined} className="fx-option" onClick={() => pick(v)}>
            <span>{t}</span>{v === current && <Check size={16} aria-hidden />}
          </button>
        ))}
      </div>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => new Date(`${s}T00:00:00`);
type DateProps = { label: string; value: string; onChange: (value: string) => void; min?: string; required?: boolean };

/** Dates are yyyy-mm-dd text, as the API expects. */
export function DateField({ label, value, onChange, min, required }: DateProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const { panel, open, hide } = usePopover(trigger, 300);
  const today = iso(new Date());
  const start = () => value || (min && min > today ? min : today);
  const [focus, setFocus] = useState(start);
  const shown = parse(focus);
  const year = shown.getFullYear(), month = shown.getMonth();
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const moved = useRef(false);
  useEffect(() => {
    if (open && moved.current) panel.current?.querySelector<HTMLElement>("[data-current]")?.focus();
    moved.current = false;
  }, [focus, open, panel]);
  const clamp = (s: string) => (min && s < min ? min : s);
  const step = (months: number) => {
    const last = new Date(year, month + months + 1, 0).getDate();
    setFocus(clamp(iso(new Date(year, month + months, Math.min(shown.getDate(), last)))));
  };
  const pick = (v: string) => { onChange(v); hide(); };
  function keys(e: KeyboardEvent<HTMLDivElement>) {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    moved.current = true;
    setFocus(clamp(iso(new Date(year, month, shown.getDate() + by))));
  }
  const nice = (s: string) => parse(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="fx" data-field>
      <span className="fx-label" id={`${id}-l`}>{label}</span>
      <button ref={trigger} type="button" className="input fx-trigger" aria-haspopup="dialog" aria-expanded={open} aria-labelledby={`${id}-l ${id}-v`} popoverTarget={`${id}-cal`}
        onClick={() => { if (!open) setFocus(start()); }}>
        <span id={`${id}-v`} className={value ? undefined : "fx-placeholder"}>{value ? nice(value) : "Pick a date"}</span><CalendarDays size={18} aria-hidden />
      </button>
      {required && <input className="fx-proxy" tabIndex={-1} aria-hidden required value={value} onChange={() => {}} />}
      <div ref={panel} id={`${id}-cal`} popover="auto" role="dialog" aria-label={`${label} calendar`} className="fx-pop fx-cal">
        <div className="fx-cal-head">
          <button type="button" className="fx-nav" aria-label="Previous month" disabled={!!min && iso(new Date(year, month, 0)) < min} onClick={() => step(-1)}><ChevronLeft size={18} aria-hidden /></button>
          <b aria-live="polite">{shown.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
          <button type="button" className="fx-nav" aria-label="Next month" onClick={() => step(1)}><ChevronRight size={18} aria-hidden /></button>
        </div>
        <div className="fx-days" onKeyDown={keys}>
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className="fx-weekday" aria-hidden>{d}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const day = `${year}-${pad(month + 1)}-${pad(i + 1)}`;
            return <button key={day} type="button" data-date={day} data-current={day === focus ? "" : undefined} tabIndex={day === focus ? 0 : -1} className={`fx-day${day === value ? " sel" : ""}${day === today ? " today" : ""}`} aria-label={nice(day)} aria-pressed={day === value} disabled={!!min && day < min} onClick={() => pick(day)}>{i + 1}</button>;
          })}
        </div>
        {!required && value && <button type="button" className="fx-option" onClick={() => pick("")}>Clear date</button>}
      </div>
    </div>
  );
}

type NumberProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "min" | "max"> & { value?: string; defaultValue?: string | number | null; onChange?: (value: string) => void; min?: number; max?: number; decimal?: boolean };

/** A text box with a number keyboard: no spinner arrows, and the mouse wheel cannot change it. */
export function NumberField({ value, defaultValue, onChange, min, max, decimal, className = "", ...p }: NumberProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [own, setOwn] = useState(() => String(defaultValue ?? ""));
  const current = value ?? own;
  useEffect(() => {
    const n = Number(current);
    const wrong = current === "" ? "" : !Number.isFinite(n) ? "Enter a number." : min !== undefined && n < min ? `Enter ${min.toLocaleString("en-IN")} or more.` : max !== undefined && n > max ? `Enter ${max.toLocaleString("en-IN")} or less.` : "";
    ref.current?.setCustomValidity(wrong);
  }, [current, min, max]);
  return <input {...p} ref={ref} className={`input ${className}`} type="text" inputMode={decimal ? "decimal" : "numeric"} autoComplete="off" value={current}
    onChange={(e) => {
      const next = e.target.value.replace(/,/g, "");
      if (!(decimal ? /^\d*\.?\d*$/ : /^\d*$/).test(next)) return;
      setOwn(next);
      onChange?.(next);
    }} />;
}

/** Our own button in front of the file input. The device's file chooser still opens. */
export function FileButton({ label, accept, disabled, onFile }: { label: string; accept: string; disabled?: boolean; onFile: (file: File) => void }) {
  return <label className={`btn btn-outline fx-file${disabled ? " disabled" : ""}`}>
    <Upload size={18} aria-hidden /><span>{label}</span>
    <input type="file" className="sr-only" accept={accept} disabled={disabled} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) onFile(file); }} />
  </label>;
}

export function StarRating({ label, name }: { label: string; name: string }) {
  return <fieldset className="stars" data-field>
    <legend className="fx-label">{label}</legend>
    {[1, 2, 3, 4, 5].map((n) => <label key={n}><input type="radio" className="sr-only" name={name} value={n} required /><Star size={24} className="st-off" aria-hidden /><Star size={24} weight="fill" className="st-on" aria-hidden /><span className="sr-only">{n} out of 5</span></label>)}
  </fieldset>;
}

type Field = HTMLInputElement | HTMLTextAreaElement;
/** The words on screen that name this field, or "" when there are none. */
function fieldName(el: Field) {
  const wrap = el.closest("[data-field]");
  const label = wrap ? wrap.querySelector(".fx-label") : el.labels?.[0]?.querySelector(".label") ?? el.labels?.[0];
  const own = label?.querySelector(".label") ?? label;
  const text = [...(own?.childNodes ?? [])].find((n) => n.textContent?.trim())?.textContent;
  return (text ?? el.getAttribute("aria-label") ?? "").trim();
}

function message(el: Field) {
  const v = el.validity;
  const name = fieldName(el);
  if (v.customError) return name ? `${name}: ${el.validationMessage}` : el.validationMessage;
  if (v.valueMissing) {
    if (el.type === "checkbox") return "Tick this to continue.";
    if (el.classList.contains("fx-proxy")) return name ? `Pick a date for "${name}".` : "Pick a date.";
    if (el.type === "radio") return name ? `Choose one for "${name}".` : "Choose one.";
    return name ? `Fill in "${name}".` : "Fill this in.";
  }
  if (v.patternMismatch) return "Start the link with https://";
  if (v.typeMismatch) return el.type === "email" ? "Enter a full email address." : "Enter a full web address.";
  if (v.tooShort) return `Use at least ${(el as HTMLInputElement).minLength} characters.`;
  return "Check this field.";
}

/** Shows form errors in our style in place of the browser's bubbles. Put one in the layout. */
export function FormGuard(): ReactNode {
  const box = useRef<HTMLDivElement>(null);
  const boxId = useId();
  const [text, setText] = useState("");
  useEffect(() => {
    let busy = false;
    let field: Field | undefined;
    // The control that has focus, which is the date button when the field itself is hidden.
    let described: HTMLElement | undefined;
    let before: string | null = null;
    const clear = () => {
      field?.removeAttribute("aria-invalid");
      if (before === null) described?.removeAttribute("aria-describedby");
      else described?.setAttribute("aria-describedby", before);
      described = undefined;
      field = undefined;
      if (box.current?.matches(":popover-open")) box.current.hidePopover();
      setText("");
    };
    const place = () => {
      const el = box.current;
      if (!el || !field) return;
      const at = (field.closest("[data-field]") ?? field).getBoundingClientRect();
      el.style.top = `${at.bottom + 4}px`;
      el.style.left = `${Math.max(8, Math.min(at.left, window.innerWidth - 268))}px`;
    };
    const invalid = (e: Event) => {
      e.preventDefault();
      // One message at a time: the first field that is wrong.
      if (busy) return;
      busy = true;
      setTimeout(() => { busy = false; });
      clear();
      field = e.target as Field;
      field.setAttribute("aria-invalid", "true");
      const wrap = field.closest("[data-field]");
      const target = wrap ? wrap.querySelector<HTMLElement>("button, input:not(.fx-proxy)") : field;
      if (target) {
        described = target;
        before = target.getAttribute("aria-describedby");
        target.setAttribute("aria-describedby", [before, boxId].filter(Boolean).join(" "));
      }
      target?.focus({ preventScroll: true });
      (wrap ?? field).scrollIntoView({ block: "center" });
      setText(message(field));
      box.current?.showPopover();
      requestAnimationFrame(place);
    };
    const edited = () => clear();
    // A tick as soon as what is typed is right. Read a moment later, after custom checks have run.
    const ticked = (e: Event) => {
      const el = e.target as Field;
      if (!el.matches?.("input.input, textarea.input")) return;
      setTimeout(() => el.toggleAttribute("data-ok", el.value.trim() !== "" && el.validity.valid && (el.required || el.type === "url" || el.type === "email")));
    };
    document.addEventListener("input", ticked, true);
    document.addEventListener("invalid", invalid, true);
    document.addEventListener("input", edited, true);
    document.addEventListener("click", edited, true);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("invalid", invalid, true);
      document.removeEventListener("input", ticked, true);
      document.removeEventListener("input", edited, true);
      document.removeEventListener("click", edited, true);
      window.removeEventListener("scroll", place, true);
    };
  }, [boxId]);
  return <div ref={box} id={boxId} popover="manual" role="alert" className="fx-error">{text}</div>;
}
