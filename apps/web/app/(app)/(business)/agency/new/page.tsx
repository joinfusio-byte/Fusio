"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog, DateField, EmptyState, NumberField, Select } from "@fusio/ui";
import { api, useLoad, type ApiCampaign, type Options, apiAll } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { readRole } from "../../../../../lib/role";
import { supabase } from "../../../../../lib/auth";
import { P8Card, day, money, rupees } from "../../../p8/card";
import { YourCampaigns, type Own } from "../../../p8/yours";

type Agency = { kind?: "agency" | "brand"; agencyId: string; name: string; role: string; verified?: boolean };
const load = async () => {
  const [me, options] = await Promise.all([api<{ agencies: Agency[] }>("agency", "/me"), api<Options>("agency", "/options")]);
  const agency = me.agencies[0];
  const own = agency ? (await apiAll<Own>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [];
  return { agency, own, options };
};
const empty = { title: "", area: "", min: "3000", max: "5000", spots: "2", deadline: "", category: "Food", work: "", followers: "0", followersMax: "", about: "", city: "", visitOn: "", submitBy: "", postBy: "", rights: "", payDays: "", payType: "paid", barter: "", pr: "no", circles: "" };
const quick = ["1 Reel", "2 Stories", "1 Post", "1 YouTube Short"];
const done = { publish: "Campaign published.", pause: "Campaign paused.", resume: "Campaign resumed.", close: "Campaign closed." };

const loadCircles = () => api<{ items: { id: string; name: string }[] }>("agency", "/circles");

/** Up to three circles where this campaign is shown. */
function CirclePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { data } = useLoad(loadCircles);
  const picked = value ? value.split(",") : [];
  if (!data?.items.length) return null;
  return (<section className="p8-section-card" aria-label="Circles">
    <h2>Circles (optional)</h2>
    <p>Show this campaign in up to 3 circles once it is published.</p>
    <div className="row" style={{ flexWrap: "wrap" }} role="group" aria-label="Circles">{data.items.map((c) => {
      const on = picked.includes(c.id);
      return <button key={c.id} type="button" className={`chip${on ? " sel" : ""}`} aria-pressed={on} disabled={!on && picked.length >= 3} onClick={() => onChange((on ? picked.filter((x) => x !== c.id) : [...picked, c.id]).join(","))}>{c.name}</button>;
    })}</div>
  </section>);
}

export default function NewCampaign() {
  const { data, error, reload } = useLoad(load);
  const [f, setF] = useState(empty);
  const [picked, setKind] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState("");
  const [registered, setRegistered] = useState(false);
  const [sending, setSending] = useState(false);
  const [tab, setTab] = useState<"create" | "yours">("create");
  // The form as last saved. Publishing from below waits until nothing has changed since.
  const [saved, setSaved] = useState("");
  const [fromList, setFromList] = useState(false);
  // Name and email from the signed-in account (Google sends both). Shown on the registration form.
  const [account, setAccount] = useState<{ name: string; email: string }>();
  useEffect(() => {
    void supabase?.auth.getSession().then(({ data: { session } }) => {
      if (session) setAccount({ name: String(session.user.user_metadata.full_name ?? ""), email: session.user.email ?? "" });
    });
  }, []);
  const [showPreview, setShowPreview] = useState(false);
  const message = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const read = () => setTab(location.hash === "#yours" ? "yours" : "create");
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  useEffect(() => { if (result) message.current?.scrollIntoView({ block: "nearest" }); }, [result]);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, own, options } = data;
  // Read in the browser only: this form shows after the data has loaded.
  const kind = picked || (typeof location !== "undefined" && readRole() === "brand" ? "brand" : "agency");
  const isBrand = kind === "brand";
  if (!agency) return (<div className="p8">
    <header className="p8-head"><div><h1>{isBrand ? "Register your business" : "Register your agency"}</h1><p>You can save drafts straight away. Publishing needs verification.</p></div></header>
    <div className="reg">
      {registered ? <div className="p8-section-card">
        <h2>{isBrand ? "Business registered." : "Agency registered."}</h2>
        <p role="status">Save your first campaign draft now. We will verify your details, and publishing opens once verification is complete.</p>
        <button type="button" className="btn btn-primary" onClick={reload}>Save a draft campaign</button>
      </div> : <form className="p8-section-card" onSubmit={(e) => {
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
        {account?.name && <label>Your name<input className="input" value={account.name} readOnly /></label>}
        {account?.email && <label>Email<input className="input" type="email" value={account.email} readOnly /></label>}
        <span className="fx-label">Business type</span>
        <div className="p8-seg" role="group" aria-label="Business type">{([["agency", "Agency"], ["brand", "Brand / local business"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>
        <label>{isBrand ? "Brand or business name" : "Agency name"}<input className="input" name="name" autoComplete="organization" placeholder="Your business name" required maxLength={80} /></label>
        <label>Area<input className="input" name="area" placeholder="Neighbourhood and city" required maxLength={80} /></label>
        <label>Phone or WhatsApp<input className="input" name="phone" type="tel" autoComplete="tel" placeholder="+91 " required maxLength={20} /></label>
        <p>Used for verification. Not shown publicly.</p>
        {result && <p role="alert" className="msg err">{result.text}</p>}
        <button className="btn btn-primary" disabled={sending} aria-busy={sending}>{sending ? "Registering" : "Register"}</button>
      </form>}
      <aside className="p8-section-card"><h2>What happens next</h2><ol>
        {[["Register", "Tell us who you are. It takes a minute."], ["Save drafts", "Draft campaigns straight away, pay and deliverables included."], ["Verification", "We check your business before anything goes live."], ["Publish", "Verified publishers can publish and choose creators."]].map(([head, text], i) =>
          <li key={head} className={registered && !i ? "done" : ""}><b>{head}</b>{text}</li>)}
      </ol></aside>
    </div>
  </div>);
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
  const badVisit = f.visitOn !== "" && f.postBy !== "" && f.postBy < f.visitOn;
  const badSubmit = f.submitBy !== "" && ((f.visitOn !== "" && f.submitBy < f.visitOn) || (f.postBy !== "" && f.submitBy > f.postBy));
  const invalid = badRange || badFollowers || badVisit || badSubmit;
  const failed = (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.entries(e.fields).map(([field, message]) => `${field}: ${message}`).join(". ") : e.message });
  const set = (key: keyof typeof f) => (value: string) => { setF((old) => ({ ...old, [key]: value })); setResult(undefined); };
  const count = (key: keyof typeof f, label: string, min: number, max?: number, required = true) => (
    <label>{label}<NumberField required={required} min={min} max={max} value={f[key]} onChange={set(key)} /></label>
  );
  const date = (key: keyof typeof f, label: string, required: boolean, min?: string) => <DateField label={label} required={required} min={min} value={f[key]} onChange={set(key)} />;
  const field = (key: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label>{label}<input className="input" required {...props} value={f[key]} onChange={(e) => set(key)(e.target.value)} /></label>
  );
  const open = (next: "create" | "yours") => {
    setTab(next);
    history.replaceState(history.state, "", next === "yours" ? "#yours" : location.pathname);
    window.scrollTo(0, 0);
  };
  const clear = () => { setF(empty); setEditing(""); setSaved(""); setFromList(false); };

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (invalid) return;
    setBusy(true);
    setResult(undefined);
    const sent = JSON.stringify(f);
    api<{ id: string }>("agency", editing ? `/campaigns/${editing}` : `/agencies/${agency!.agencyId}/campaigns`, editing ? "PATCH" : "POST", { title: f.title, area: f.area, ...payFields, spots: Number(f.spots), deadline: f.deadline, category, deliverables: f.work, minFollowers: Number(f.followers), maxFollowers, description: f.about, city: f.city, visitOn: f.visitOn || null, submitBy: f.submitBy || null, postBy: f.postBy || null, usageRights: f.rights, circleIds: f.circles ? f.circles.split(",") : [], ...(canPublish ? { prOn: f.pr === "yes" } : {}), payWithinDays: isBarter || f.payDays === "" ? null : Number(f.payDays) })
      .then((c) => { setEditing(c.id); setSaved(sent); setResult({ ok: true, text: canPublish ? "Draft saved. Publish it below." : "Draft saved. An owner or admin can publish it." }); return reload(); }, failed)
      .finally(() => setBusy(false));
  }
  const act = (id: string, action: keyof typeof done) => {
    setResult(undefined);
    api("agency", `/campaigns/${id}/${action}`, "POST").then(() => {
      // A published campaign cannot be edited, so it leaves the form.
      if (action === "publish" && id === editing) { clear(); open("yours"); }
      setResult({ ok: true, text: done[action] });
      return reload();
    }, failed);
  };
  const edit = (id: string) => { setResult(undefined); Promise.all([api<ApiCampaign>("agency", `/campaigns/${id}`), api<{ circleIds: string[] }>("agency", `/campaigns/${id}/circles`)]).then(([c, t]) => {
    const next = { title: c.title, area: c.area, min: String(c.minPaise / 100), max: String(c.maxPaise / 100), spots: String(c.spots), deadline: c.deadline, category: c.category ?? "Other", work: c.deliverables ?? "", followers: String(c.minFollowers ?? 0), followersMax: c.maxFollowers ? String(c.maxFollowers) : "", about: c.description ?? "", city: c.city ?? "", visitOn: c.visitOn ?? "", submitBy: c.submitBy ?? "", postBy: c.postBy ?? "", rights: c.usageRights ?? "", payDays: c.payWithinDays == null ? "" : String(c.payWithinDays), payType: c.payType ?? "paid", barter: c.barter ?? "", pr: own.find((o) => o.id === id)?.prOn ? "yes" : "no", circles: t.circleIds.join(",") };
    setEditing(id); setF(next); setSaved(JSON.stringify(next)); setFromList(true); open("create");
  }, failed); };

  const parts = f.work.split("+").map((p) => p.trim()).filter(Boolean);
  const toggle = (item: string) => set("work")((parts.includes(item) ? parts.filter((p) => p !== item) : [...parts, item]).join(" + ").slice(0, 200));
  const finished = [!!(f.title.trim() && f.work.trim()), Number(f.spots) >= 1 && (isBarter ? !!f.barter.trim() : Number(f.max) > 0 && !badRange), !!f.deadline && !badVisit && !badSubmit];
  const now = finished.indexOf(false);
  const dirty = saved !== JSON.stringify(f);
  const unverified = agency.verified === false;
  const incomplete = f.about.trim().length < 30 || !f.work.trim();
  const blocked = unverified ? "Publishing opens once Fusio verifies your business. Your drafts are safe." : !editing || dirty ? "Save your draft first." : incomplete ? "Add a description of at least 30 characters and the deliverables, then save." : "";
  const followersText = maxFollowers === null ? `${Number(f.followers).toLocaleString("en-IN")}+ followers` : `${Number(f.followers).toLocaleString("en-IN")} to ${maxFollowers.toLocaleString("en-IN")} followers`;
  const heading = tab === "yours" ? ["Your campaigns", "What is live, what is waiting and what needs you."] : ["Post a campaign", "Creators see what you write here."];

  return (<div className="p8">
    <div className="p8-head">
      <div><h1>{heading[0]}</h1><p>{heading[1]}</p></div>
      <Link className="btn btn-outline" href="/agency/team">Team · {agency.name}</Link>
    </div>
    <nav className="p8-tabs" aria-label="Campaign views">
      <button type="button" aria-current={tab === "create" ? "page" : undefined} onClick={() => open("create")}>Create campaign</button>
      <button type="button" aria-current={tab === "yours" ? "page" : undefined} onClick={() => open("yours")}>Your campaigns</button>
    </nav>
    {result && <p ref={message} role={result.ok ? "status" : "alert"} className={result.ok ? "done" : "msg err"}>{result.text}</p>}

    {tab === "yours" && <YourCampaigns own={own} business={agency.name} verified={agency.verified} canCreate={canCreate} canPublish={canPublish} onCreate={() => open("create")} onEdit={edit} onAction={act} />}
    {tab === "create" && !canCreate && <EmptyState title="Viewers cannot create campaigns" />}
    {tab === "create" && canCreate && <div className="p8-create">
      <div className="p8-col">
        <ol className="p8-stepper" aria-label="Progress">{["Details", "Pay & spots", "Dates & terms"].map((label, i) => (
          <li key={label} className={finished[i] ? "done" : i === now ? "now" : ""} aria-current={i === now ? "step" : undefined}><a href={`#step-${i + 1}`} onClick={(e) => { e.preventDefault(); document.getElementById(`step-${i + 1}`)?.scrollIntoView({ block: "start" }); }}><b aria-hidden>{finished[i] ? "✓" : i + 1}</b>{label}<span className="sr-only">{finished[i] ? ": done" : ""}</span></a></li>
        ))}</ol>
        <div className={unverified ? "p8-gate wait" : "p8-gate"}>
          <b>{unverified ? "Waiting for verification" : agency.verified ? "Verified business. You can publish." : "Publishing needs verification"}</b>
          <p>{unverified ? "You can save drafts now. Publishing opens once Fusio verifies you." : "Drafts can be saved at any time."}</p>
        </div>
        <form className="p8-col" onSubmit={save}>
          <section id="step-1" className="p8-section-card" aria-label="Campaign details">
            <h2>1. Campaign details</h2>
            <p>What creators see first. Keep the title short and clear.</p>
            <div className="p8-fields">
              <div className="full">{field("title", "Campaign title", { maxLength: 120, placeholder: "e.g. Weekend brunch reel at our café" })}</div>
              <Select label="Category" value={category} onChange={set("category")} options={choices([...options.categories, "Other"], category)} />
              {field("area", "Area", { maxLength: 80, placeholder: "Your neighbourhood" })}
              <div className="full"><label>Description<textarea className="input" rows={4} maxLength={2000} value={f.about} placeholder="What should the creator experience and show?" onChange={(e) => set("about")(e.target.value)} /></label><small>At least 30 characters to publish.</small></div>
              <div className="full">
                {field("work", "Deliverables", { maxLength: 200, placeholder: "e.g. 1 Reel + 2 Stories" })}
                <div className="p8-chips" role="group" aria-label="Quick add">{quick.map((q) => <button key={q} type="button" aria-pressed={parts.includes(q)} onClick={() => toggle(q)}>{q}</button>)}</div>
              </div>
              <div>{count("followers", "Minimum followers", 0)}</div>
              <div>{count("followersMax", "Maximum followers (optional)", 1, undefined, false)}{badFollowers && <p role="alert" className="p8-err">Maximum followers must be at least the minimum.</p>}</div>
            </div>
          </section>

          <section id="step-2" className="p8-section-card" aria-label="Pay and spots">
            <h2>2. Pay and spots</h2>
            <p>You pay creators directly. No platform fee today.</p>
            <div className="p8-fields">
              <div className="full p8-seg" role="group" aria-label="Compensation">{([["paid", "Paid"], ["barter", "Barter"], ["mixed", "Mixed"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={f.payType === id} onClick={() => set("payType")(id)}>{label}</button>)}</div>
              {!isBarter && <div>{count("min", "Minimum pay (₹)", 1, 10_000_000)}</div>}
              {!isBarter && <div>{count("max", "Maximum pay (₹)", 1, 10_000_000)}{badRange && <p role="alert" className="p8-err">Maximum pay must be at least the minimum.</p>}</div>}
              {f.payType !== "paid" && <div className="full">{field("barter", "Creator receives", { maxLength: 300, placeholder: "e.g. Dinner for two" })}</div>}
              {count("spots", "Creator spots", 1, 1000)}
              <Select label="City (optional)" value={f.city} onChange={set("city")} options={[["", "Not set"], ...choices(options.cities, f.city)]} />
            </div>
            <div className="p8-budget">
              <div>Budget estimate<b>{isBarter ? "No cash" : rupees(Number(f.spots) * Number(f.max))}</b></div>
              <div>{isBarter ? "Barter only" : `${Number(f.spots)} spots × ${rupees(Number(f.max))} maximum pay`}<br />You pay only creators you select.</div>
            </div>
          </section>

          <section id="step-3" className="p8-section-card" aria-label="Dates and terms">
            <h2>3. Dates and terms</h2>
            <p>Creators see these before applying.</p>
            <div className="p8-fields">
              {date("deadline", "Apply by", true, new Date().toLocaleDateString("en-CA"))}
              {date("visitOn", "Visit date (optional)", false)}
              <div>{date("submitBy", "Submit content by (optional)", false, f.visitOn || undefined)}{badSubmit && <p role="alert" className="p8-err">Use a date from the visit up to the posting date.</p>}</div>
              <div>{date("postBy", "Post by (optional)", false, f.submitBy || f.visitOn || undefined)}{badVisit && <p role="alert" className="p8-err">Posting cannot be before the visit.</p>}</div>
              <div className="full">{field("rights", "Usage rights (optional)", { required: false, maxLength: 500, placeholder: "e.g. We may repost for 3 months" })}</div>
              {!isBarter && <div>{count("payDays", "Pay within (days, optional)", 0, 180, false)}<small>Counted from content approval.</small></div>}
            </div>
          </section>

          <CirclePicker value={f.circles} onChange={set("circles")} />

          {canPublish && <section className="p8-section-card" aria-label="Invited PR help">
            <h2>PR help (optional)</h2>
            <p>An invited PR builds a creator shortlist for you to approve. Invite them from Your campaigns after saving. Approved PRs on Fusio run their own shortlists in PR mode.</p>
            <div className="p8-seg" role="group" aria-label="Invited PR help">{([["no", "No invited PR"], ["yes", "Invite a PR"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={f.pr === id} onClick={() => set("pr")(id)}>{label}</button>)}</div>
          </section>}

          <div className={canPublish && !blocked ? "p8-save" : "p8-save stick"}>
            <button className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Saving" : editing ? "Save changes" : "Save draft"}</button>
            {editing && <button type="button" className="btn btn-outline" onClick={() => { clear(); setResult(undefined); }}>{fromList ? "Cancel editing" : "Start a new campaign"}</button>}
          </div>
        </form>

        {canPublish && <div className={blocked ? "p8-publish" : "p8-publish stick"}>
          <div><b>Ready to publish?</b><p id="publish-reason">{blocked || "After publishing you cannot edit it. You can pause or close it."}</p></div>
          {blocked
            ? <button type="button" className="btn btn-primary" disabled aria-describedby="publish-reason">Publish campaign</button>
            : <span className="p8-primary"><ConfirmDialog trigger="Publish campaign" title={`Publish ${f.title}?`} onConfirm={() => act(editing, "publish")}>Creators will be able to see it and apply. A published campaign cannot be edited.</ConfirmDialog></span>}
        </div>}
      </div>

      <aside className={showPreview ? "p8-rail open" : "p8-rail"} aria-label="Creator preview">
        <p>Creator preview</p>
        <button type="button" className="btn btn-outline p8-toggle" aria-expanded={showPreview} onClick={() => setShowPreview(!showPreview)}>{showPreview ? "Hide creator preview" : "Show creator preview"}</button>
        <div className="p8-preview">
          <P8Card as="div" status={{ word: "Preview", note: "Not live yet", tone: "grey" }} pill={f.deadline ? `Apply by ${day(f.deadline)}` : undefined}
            title={f.title || "Your campaign title"} by={agency.name} area={f.area || "Area"} verified={agency.verified}
            amount={money(f.payType, Number(f.min), Number(f.max))} amountLabel={isBarter ? f.barter || "Creator receives" : f.payType === "mixed" ? `+ ${f.barter || "barter"}` : "per creator"}
            facts={[
              ["What to do", f.work || "Add deliverables", f.visitOn ? `Visit ${day(f.visitOn)}` : undefined],
              ["By when", f.postBy ? `Post by ${day(f.postBy)}` : f.deadline ? `Apply by ${day(f.deadline)}` : "Pick a date", `${Number(f.spots)} ${Number(f.spots) === 1 ? "spot" : "spots"}${f.city ? ` · ${f.city}` : ""}`],
              ["Payment", isBarter ? "No cash" : f.payDays === "" ? "Not stated" : `Within ${f.payDays} days`, isBarter ? "Barter" : `Paid by the ${agency.kind === "brand" ? "brand" : "agency"}`],
            ]}>
            <p className="p8-note">{followersText} · {category}{f.rights ? ` · Usage: ${f.rights}` : ""}</p>
          </P8Card>
        </div>
      </aside>
    </div>}
  </div>);
}
