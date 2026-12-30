"use client";
import { Icon, P3 } from "../../p3";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, DateField, EmptyState, NumberField, Select } from "@fusio/ui";
import { CampaignCard } from "../../../card";
import { api, toCard, useLoad, type ApiCampaign, type Options, apiAll } from "../../../../lib/api";
import { Pending } from "../../load";
import { readRole } from "../../../../lib/role";
import { ShareButton } from "../../share";

type Agency = { kind?: "agency" | "brand"; agencyId: string; name: string; role: string };
type Own = { id: string; title: string; status: string; spots: number; removed?: boolean };
const load = async () => {
  const [me, options] = await Promise.all([api<{ agencies: Agency[] }>("agency", "/me"), api<Options>("agency", "/options")]);
  const agency = me.agencies[0];
  const own = agency ? (await apiAll<Own>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [];
  return { agency, own, options };
};
const empty = { title: "", area: "", min: "3000", max: "5000", spots: "2", deadline: "", category: "Food", work: "", followers: "0", followersMax: "", about: "", city: "", visitOn: "", submitBy: "", postBy: "", rights: "", payDays: "", payType: "paid", barter: "" };

export default function NewCampaign() {
  const { data, error, reload } = useLoad(load);
  const [f, setF] = useState(empty);
  const [picked, setKind] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState("");
  const [registered, setRegistered] = useState(false);
  const [sending, setSending] = useState(false);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, own, options } = data;
  // Read in the browser only: this form shows after the data has loaded.
  const kind = picked || (typeof location !== "undefined" && readRole() === "brand" ? "brand" : "agency");
  const isBrand = kind === "brand";
  if (!agency) return (<P3 note="For brands & agencies">
    <p className="p3-kicker">Publish campaigns in Coimbatore</p>
    <h1>{isBrand ? "Register your business" : "Register your agency"}</h1>
    <p className="p3-sub">You can save drafts straight away. Publishing needs verification.</p>
    <div className="p3-register">
      {registered ? <div className="p3-box">
        <Icon name="check" />
        <h2>{isBrand ? "Business registered." : "Agency registered."}</h2>
        <p className="p3-sub" role="status">Save your first campaign draft now. We will verify your details, and publishing opens once verification is complete.</p>
        <button type="button" className="p3-btn" onClick={reload}>Save a draft campaign</button>
      </div> : <form className="p3-box col" onSubmit={(e) => {
        e.preventDefault();
        if (sending) return;
        const field = new FormData(e.currentTarget);
        const value = (n: string) => String(field.get(n) ?? "").trim();
        setSending(true);
        setResult(undefined);
        api("agency", "/agencies", "POST", { name: value("name"), area: value("area"), phone: value("phone"), kind })
          .then(() => setRegistered(true), (x: Error) => setResult({ ok: false, text: x.message }))
          .finally(() => setSending(false));
      }}>
        <span className="p3-label">Business type</span>
        <div className="p3-seg" role="group" aria-label="Business type">{([["agency", "Agency"], ["brand", "Brand / local business"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>
        <label>{isBrand ? "Brand or business name" : "Agency name"}<input className="input" name="name" autoComplete="organization" placeholder="e.g. Bright Media" required maxLength={80} /></label>
        <label>Area in Coimbatore<input className="input" name="area" placeholder="e.g. Peelamedu" required maxLength={80} /></label>
        <label>Phone or WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" placeholder="+91 " required maxLength={20} /></label>
        <p className="p3-sub">Used for verification. Not shown publicly.</p>
        <p className="p3-note">You can save drafts straight away. Publishing needs verification — it keeps creators safe from fake campaigns.</p>
        {result && <p role="alert" className="msg err">{result.text}</p>}
        <button className="p3-btn" disabled={sending} aria-busy={sending}>{sending ? "Registering" : "Register"}</button>
      </form>}
      <aside className="p3-box p3-steps"><h2>What happens next</h2><ol>
        {[["Register", "Tell us who you are — takes a minute."], ["Save drafts", "Draft campaigns straight away, pay and deliverables included."], ["Verification", "We check your business before anything goes live."], ["Publish", "Verified publishers can publish and choose creators."]].map(([head, text], i) =>
          <li key={head} className={registered && !i ? "done" : ""}><b>{head}</b>{text}</li>)}
      </ol></aside>
    </div>
  </P3>);
  const canCreate = agency.role !== "viewer";
  const canPublish = agency.role === "owner" || agency.role === "admin";
  const isBarter = f.payType === "barter";
  const badRange = !isBarter && Number(f.max) < Number(f.min);
  const badFollowers = f.followersMax !== "" && Number(f.followersMax) < Number(f.followers);
  const maxFollowers = f.followersMax === "" ? null : Number(f.followersMax);
  // A new campaign cannot use a removed name. A draft being edited keeps the one it has.
  const category = editing || options.categories.includes(f.category) ? f.category : "Other";
  const choices = (names: string[], current: string) => (current && !names.includes(current) ? [...names, current] : names);
  const paise = (rupees: string) => Math.round(Number(rupees) * 100);
  const payFields = { payType: f.payType as "paid" | "barter" | "mixed", barter: f.payType === "paid" ? "" : f.barter, minPaise: isBarter ? 0 : paise(f.min), maxPaise: isBarter ? 0 : paise(f.max) };
  const failed = (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.entries(e.fields).map(([field, message]) => `${field}: ${message}`).join(". ") : e.message });
  const set = (key: keyof typeof f) => (value: string) => { setF((old) => ({ ...old, [key]: value })); setResult(undefined); };
  const count = (key: keyof typeof f, label: string, min: number, max?: number, required = true) => (
    <label>{label}<NumberField required={required} min={min} max={max} value={f[key]} onChange={set(key)} /></label>
  );
  const date = (key: keyof typeof f, label: string, required: boolean, min?: string) => <DateField label={label} required={required} min={min} value={f[key]} onChange={set(key)} />;
  const field = (key: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label>{label}<input className="input" required {...props} value={f[key]} onChange={(e) => { setF({ ...f, [key]: e.target.value }); setResult(undefined); }} /></label>
  );

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (badRange || badFollowers) return;
    setBusy(true);
    setResult(undefined);
    api("agency", editing ? `/campaigns/${editing}` : `/agencies/${agency!.agencyId}/campaigns`, editing ? "PATCH" : "POST", { title: f.title, area: f.area, ...payFields, spots: Number(f.spots), deadline: f.deadline, category, deliverables: f.work, minFollowers: Number(f.followers), maxFollowers, description: f.about, city: f.city, visitOn: f.visitOn || null, submitBy: f.submitBy || null, postBy: f.postBy || null, usageRights: f.rights, payWithinDays: isBarter || f.payDays === "" ? null : Number(f.payDays) })
      .then(() => { setF(empty); setEditing(""); setResult({ ok: true, text: canPublish ? "Draft saved. Publish it below." : "Draft saved. An owner or admin can publish it." }); return reload(); }, failed)
      .finally(() => setBusy(false));
  }
  const publish = (id: string) => { setResult(undefined); api("agency", `/campaigns/${id}/publish`, "POST").then(() => { setResult({ ok: true, text: "Campaign published." }); return reload(); }, failed); };
  const close = (id: string) => { setResult(undefined); api("agency", `/campaigns/${id}/close`, "POST").then(() => { setResult({ ok: true, text: "Campaign closed." }); return reload(); }, failed); };
  const move = (id: string, action: "pause" | "resume", done: string) => { setResult(undefined); api("agency", `/campaigns/${id}/${action}`, "POST").then(() => { setResult({ ok: true, text: done }); return reload(); }, failed); };
  const edit = (id: string) => { setResult(undefined); api<ApiCampaign>("agency", `/campaigns/${id}`).then((c) => { setEditing(id); setF({ title: c.title, area: c.area, min: String(c.minPaise / 100), max: String(c.maxPaise / 100), spots: String(c.spots), deadline: c.deadline, category: c.category ?? "Other", work: c.deliverables ?? "", followers: String(c.minFollowers ?? 0), followersMax: c.maxFollowers ? String(c.maxFollowers) : "", about: c.description ?? "", city: c.city ?? "", visitOn: c.visitOn ?? "", submitBy: c.submitBy ?? "", postBy: c.postBy ?? "", rights: c.usageRights ?? "", payDays: c.payWithinDays == null ? "" : String(c.payWithinDays), payType: c.payType ?? "paid", barter: c.barter ?? "" }); window.scrollTo(0, 0); }, failed); };
  const preview = toCard({ id: "preview", agencyId: agency.agencyId, agencyName: agency.name, title: f.title || "Your campaign title", area: f.area || "Area", ...payFields, spots: Number(f.spots), deadline: f.deadline || new Date().toISOString().slice(0, 10), category, deliverables: f.work, minFollowers: Number(f.followers), maxFollowers });

  return (<>
    <h1>Create campaign</h1>
    <Link className="btn btn-outline" href="/agency/team">Team</Link>
    <p className="muted">{agency.name}</p>
    {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "done" : "msg err"}>{result.text}</p>}
    {!canCreate && <EmptyState title="Viewers cannot create campaigns" />}
    {canCreate && <div className="grid g-form">
      <form className="card form-grid" onSubmit={save}>
        {field("title", "Title", { maxLength: 120 })}
        <Select label="Category" value={category} onChange={set("category")} options={choices([...options.categories, "Other"], category)} />
        <label className="span">Description<textarea className="input" rows={4} maxLength={2000} value={f.about} onChange={(e) => { setF({ ...f, about: e.target.value }); setResult(undefined); }} /></label>
        {field("work", "Deliverables", { maxLength: 200 })}
        {count("followers", "Minimum followers", 0)}
        {count("followersMax", "Maximum followers (optional)", 1, undefined, false)}
        {badFollowers && <p role="alert" className="msg err">Maximum followers must be at least the minimum.</p>}
        {field("area", "Area in Coimbatore", { maxLength: 80 })}
        <Select label="Compensation" value={f.payType} onChange={set("payType")} options={[["paid", "Paid"], ["barter", "Barter / product only"], ["mixed", "Paid + barter"]]} />
        {!isBarter && count("min", "Minimum pay (₹)", 1, 10_000_000)}
        {!isBarter && count("max", "Maximum pay (₹)", 1, 10_000_000)}
        {f.payType !== "paid" && field("barter", "What the creator receives, for example: dinner for two", { maxLength: 300 })}
        {badRange && <p role="alert" className="msg err">Maximum pay must be at least the minimum.</p>}
        {count("spots", "Creator spots", 1, 1000)}
        {date("deadline", "Apply by", true, new Date().toLocaleDateString("en-CA"))}
        <Select label="City (optional)" value={f.city} onChange={set("city")} options={[["", "Not set"], ...choices(options.cities, f.city)]} />
        {date("visitOn", "Visit date (optional)", false)}
        {date("submitBy", "Submit content by (optional)", false, f.visitOn || undefined)}
        {date("postBy", "Post by (optional)", false, f.submitBy || f.visitOn || undefined)}
        {field("rights", "Usage rights (optional), for example: we may repost for 3 months", { required: false, maxLength: 500 })}
        {!isBarter && count("payDays", "Pay within how many days of approval (optional)", 0, 180, false)}
        <button className="btn btn-primary span" disabled={busy} aria-busy={busy}>{busy ? "Saving" : editing ? "Save changes" : "Save draft"}</button>
        {editing && <button type="button" className="btn btn-ghost span" onClick={() => { setEditing(""); setF(empty); }}>Cancel editing</button>}
      </form>
      <section aria-label="Creator preview"><CampaignCard action={false} c={preview} /></section>
    </div>}
    {own.length > 0 && <h2>Your campaigns</h2>}
    {own.map((c) => (
      <article key={c.id} className="card col">
        <div className="row" style={{ justifyContent: "space-between" }}><h3>{c.title}</h3><span className="badge b-applied">{c.removed ? "Removed by Fusio" : c.status === "draft" ? "Draft" : c.status === "published" ? "Published" : c.status === "paused" ? "Paused" : "Closed"}</span></div>
        {c.status === "draft" && canPublish && <ConfirmDialog trigger="Publish" title={`Publish ${c.title}?`} onConfirm={() => publish(c.id)}>Creators will be able to see it and apply. A published campaign cannot be edited.</ConfirmDialog>}
        {c.status === "draft" && canCreate && <button type="button" className="btn btn-outline" onClick={() => edit(c.id)}>Edit</button>}
        {c.status === "published" && canPublish && <button type="button" className="btn btn-outline" onClick={() => move(c.id, "pause", "Campaign paused.")}>Pause</button>}
        {c.status === "paused" && <p className="muted small">Hidden from creators and not taking applications.</p>}
        {c.status === "paused" && canPublish && <button type="button" className="btn btn-primary" onClick={() => move(c.id, "resume", "Campaign resumed.")}>Resume</button>}
        {(c.status === "published" || c.status === "paused") && canPublish && <ConfirmDialog trigger="Close" title={`Close ${c.title}?`} onConfirm={() => close(c.id)}>No one else can apply. Waiting applications are marked Closed. This cannot be undone.</ConfirmDialog>}
        {c.status === "published" && <Link className="btn btn-outline" href={`/campaigns/${c.id}`}>View campaign</Link>}
        {c.status === "published" && <ShareButton id={c.id} title={c.title} />}
      </article>
    ))}
  </>);
}
