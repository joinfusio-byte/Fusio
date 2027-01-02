"use client";
import { X } from "@fusio/ui";
import Link from "next/link";
import { useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { DateField, DummyBadge, NumberField } from "@fusio/ui";
import { api, inr, type ApiCampaign, type Me } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { Badge, Tick, date, spotsText, summary } from "./parts";

type Panel = "form" | "guest" | "sent" | "applied";
export type ApplyHandle = { open: (panel: Panel) => void };
type Props = { ref: Ref<ApplyHandle>; campaign: ApiCampaign; me?: Me; next: string; status?: string; onSent: () => void };
type Errors = { quote?: string; days?: string; terms?: string };

const titles: Record<Panel, string> = { form: "Apply for this campaign", guest: "Log in to apply", sent: "Application sent", applied: "Your application" };

export function ApplySheet({ ref, campaign, me, next, status, onSent }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel>("form");
  const { card, barterOnly, barter, payDays, spotsLeft, pay, range } = summary(campaign);
  const rights = campaign.usageRights;
  const hasTerms = !!rights || payDays != null;
  const today = new Date().toLocaleDateString("en-CA");
  const visit = campaign.visitOn && campaign.visitOn >= today ? campaign.visitOn : "";
  const reel = me?.creatorProfile?.reelPaise;

  // Untouched fields follow the profile and campaign, which may arrive or change after the first draw.
  const [typedQuote, setQuote] = useState<string>();
  const [pickedDate, setDate] = useState<string>();
  const quote = typedQuote ?? (reel ? String(Math.round(reel / 100)) : "");
  const availableOn = pickedDate ?? visit;
  const [days, setDays] = useState("");
  const [message, setMessage] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [needsProfile, setNeedsProfile] = useState(false);

  const show = (p: Panel) => { setPanel(p); dialog.current?.scrollTo(0, 0); };
  useImperativeHandle(ref, () => ({
    open: (p) => {
      setPanel(p);
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
      requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>(p === "form" && !barterOnly ? `[id="${id}-quote"]` : ".cd-close")?.focus({ preventScroll: true }));
    },
  }), [barterOnly, id]);
  const close = () => dialog.current?.close();

  // The dialog already blocks the page behind it. This keeps Tab from leaving for the browser's own bar.
  const trap = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== "Tab") return;
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled)")].filter((el) => el.tabIndex >= 0 && el.offsetParent !== null);
    const first = all[0], last = all.at(-1);
    if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || sent) return;
    const found: Errors = {};
    if (!barterOnly && !(Number(quote) >= 1 && Number(quote) <= 10_000_000)) found.quote = "Enter your quote in rupees, for example 3000.";
    if (days && !(Number(days) >= 1 && Number(days) <= 90)) found.days = "Enter a number of days from 1 to 90.";
    if (hasTerms && !accepted) found.terms = "Accept the terms to send your application.";
    setErrors(found);
    const bad = found.quote ? "quote" : found.days ? "days" : found.terms ? "terms" : "";
    if (bad) return dialog.current?.querySelector<HTMLElement>(`[id="${id}-${bad}"]`)?.focus();
    setBusy(true); setError(""); setNeedsProfile(false);
    api("creator", `/campaigns/${campaign.id}/applications`, "POST", { quotePaise: barterOnly ? 0 : Math.round(Number(quote) * 100), availableOn: availableOn || undefined, message: message || undefined, deliveryDays: days ? Number(days) : undefined, acceptedTerms: hasTerms ? accepted : undefined })
      .then(() => { setSent(true); setTimeout(() => { show("sent"); onSent(); dialog.current?.querySelector<HTMLElement>(".cd-close")?.focus(); }, 900); }, (x: Error & { code?: string }) => { setError(x.message); setNeedsProfile(x.code === "PROFILE_REQUIRED"); })
      .finally(() => setBusy(false));
  };
  const invalid = (key: keyof Errors, hintId?: string) => ({ "aria-invalid": !!errors[key], "aria-describedby": [hintId, errors[key] && `${id}-${key}-error`].filter(Boolean).join(" ") || undefined });
  const problem = (key: keyof Errors) => errors[key] && <p id={`${id}-${key}-error`} role="alert" className="err">{errors[key]}</p>;

  const applyBy = date(campaign.deadline, { weekday: "long", day: "numeric", month: "short" });
  const closing = <p className="cd-note"><b>{spotsText(spotsLeft) || `${campaign.spots} spots`}</b> &middot; applications close {applyBy}</p>;
  const budget = campaign.maxPaise > 0 ? `Budget ${range ? `${inr(campaign.minPaise)}-${inr(campaign.maxPaise)}` : pay}` : "";
  const hint = [budget, reel ? `your reel rate ${inr(reel)}` : ""].filter(Boolean).join(" · ");
  const steps = <ol className="cd-steps">
    <li><span>1</span><p><b>Applied</b> - {campaign.agencyName} has your application.</p></li>
    <li><span>2</span><p><b>Shortlisted</b> - you will be notified.</p></li>
    <li><span>3</span><p><b>Selected</b> - your phone and WhatsApp are shared.{campaign.visitOn ? ` Visit ${date(campaign.visitOn, { weekday: "long", day: "numeric", month: "short" })}.` : ""}{campaign.postBy ? ` Post by ${date(campaign.postBy, { weekday: "long", day: "numeric", month: "short" })}.` : ""}</p></li>
  </ol>;

  return (
    <dialog ref={dialog} className="sheet" aria-labelledby={`${id}-title`} onKeyDown={trap} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet-body">
        <div className="sheet-head">
          <div><h2 id={`${id}-title`}>{titles[panel]}</h2><p className="cd-meta">{campaign.title} &middot; {campaign.agencyName}, {campaign.area}</p>{isDummy(campaign.id) && <DummyBadge />}</div>
          <button type="button" className="icon-btn cd-close" aria-label="Close apply form" onClick={close}><X size={24} aria-hidden /></button>
        </div>
        <div className="card card-tint cd-sum">
          <span className="amount">{barterOnly ? "Barter" : pay}</span><Badge kind={campaign.payType} />
          <span className="cd-meta">{barterOnly ? `You receive: ${barter}` : `For ${card.work}`} &middot; apply by {applyBy}{spotsLeft !== undefined && ` · ${spotsText(spotsLeft)}`}</span>
        </div>

        {panel === "form" && <form className="col" noValidate onSubmit={submit}>
          <p className="cd-intro">{campaign.agencyName} sees your profile{barterOnly ? "" : ", quote"} and message. {barterOnly ? "Deliverables and deadline" : "Pay, deliverables and deadline"} are agreed before work begins.</p>
          {!barterOnly && <div className="field">
            <label htmlFor={`${id}-quote`}>Your quote <span className="sr-only">in rupees</span></label>
            <div className="cd-rupee"><span aria-hidden>&#8377;</span><NumberField id={`${id}-quote`} value={quote} onChange={(v) => { setQuote(v); setErrors((x) => ({ ...x, quote: undefined })); }} {...invalid("quote", hint ? `${id}-quote-hint` : undefined)} /></div>
            {hint && <p id={`${id}-quote-hint`} className="hint">{hint}</p>}
            {problem("quote")}
          </div>}
          <div className="form-grid two">
            <div className="field">
              <DateField label="Available date (optional)" min={today} value={availableOn} onChange={setDate} />
              {availableOn && <p className="hint"><b>{date(availableOn)}</b>{visit && <><br />{availableOn === visit ? "The planned visit day. Change it if another day suits you." : `The planned visit day is ${date(visit)}.`}</>}</p>}
            </div>
            <div className="field">
              <label htmlFor={`${id}-days`}>Delivery days <span>(optional)</span></label>
              <NumberField id={`${id}-days`} placeholder="3" value={days} onChange={(v) => { setDays(v); setErrors((x) => ({ ...x, days: undefined })); }} {...invalid("days", `${id}-days-hint`)} />
              <p id={`${id}-days-hint`} className="hint">Days you need to deliver.</p>
              {problem("days")}
            </div>
          </div>
          <div className="field">
            <label htmlFor={`${id}-message`}>Message to {campaign.agencyName} <span>(optional)</span></label>
            <textarea id={`${id}-message`} className="input" rows={3} maxLength={500} placeholder="Why you? One line about your audience or a similar reel you made." value={message} onChange={(e) => setMessage(e.target.value)} />
            <p className="cd-count">{message.length} / 500</p>
          </div>

          <div className="card card-tint col tight">
            <h3>Before you apply</h3>
            <ul>
              {rights && <li>Usage rights: {rights}</li>}
              {barterOnly ? <li><b>You receive: {barter}</b></li> : <li><b>{payDays != null ? `Payment within ${payDays} days of approval, paid directly by the business.` : "Payment timing is not stated. Agree it before you start."}</b></li>}
            </ul>
            {hasTerms && <>
              <label className="check"><input id={`${id}-terms`} type="checkbox" checked={accepted} onChange={(e) => { setAccepted(e.target.checked); setErrors((x) => ({ ...x, terms: undefined })); }} {...invalid("terms")} />I accept these terms</label>
              {problem("terms")}
            </>}
          </div>
          <p className="cd-intro">Your phone and WhatsApp are shared with {campaign.agencyName} <b>only if you are selected</b>.</p>
          <div className="cd-asrow">
            <p>{me ? <>Applying as <b>{me.name}</b>{me.creatorProfile && ` · ${me.creatorProfile.followers.toLocaleString("en-IN")} followers · ${me.creatorProfile.area}`}</> : "Applying with your Fusio profile"}</p>
            <Link href="/profile">Edit profile</Link>
          </div>
          {error && <p role="alert" className="err">{error}</p>}
          {needsProfile && <Link className="btn btn-secondary btn-lg btn-block" href="/onboarding">Set up your profile</Link>}
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy || sent} aria-busy={busy}>{sent ? "Application sent" : busy ? "Sending" : "Send application"}</button>
          {closing}
        </form>}

        {panel === "guest" && <div className="col">
          <h3 className="cd-big">Want to apply?</h3>
          <p className="cd-lede">Log in to send your application. You can read everything on this page before logging in.</p>
          <ul className="cd-ticks">
            <li><Tick badge /><span>Browse campaigns before signup</span></li>
            <li><Tick badge /><span>{barterOnly ? "Barter campaign, no cash payment" : "No platform fee today, payment is direct"}</span></li>
            <li><Tick badge /><span>Your number is shared only if selected</span></li>
          </ul>
          <Link className="btn btn-primary btn-lg btn-block" href={next}>Log in to apply</Link>
          <Link className="btn btn-secondary btn-lg btn-block" href="/signup">Create account</Link>
          {closing}
        </div>}

        {(panel === "sent" || panel === "applied") && <div className="col">
          <span className="cd-done" aria-hidden><Tick /></span>
          <h3 className="cd-big">{panel === "sent" ? "Application sent" : "You applied"}</h3>
          {panel === "applied" && status && <p><span className="badge b-applied">Status: {status}</span></p>}
          <p className="cd-lede">Your application is with {campaign.agencyName}. You will be notified if you are shortlisted.</p>
          {steps}
          {panel === "sent" ? <>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => show("applied")}>See application status</button>
            <Link className="btn btn-secondary btn-lg btn-block" href="/discover">Browse more campaigns</Link>
          </> : <>
            <Link className="btn btn-primary btn-lg btn-block" href="/my-campaigns">Track in My campaigns</Link>
            <Link className="btn btn-secondary btn-lg btn-block" href={next.replace("/login?next=/campaigns/", "/communities/")}>Open campaign community</Link>
          </>}
        </div>}
      </div>
    </dialog>
  );
}
