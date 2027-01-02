"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Alert, ButtonLink, DateField, EmptyState, NumberField, PageHeader, Select, Textarea } from "@fusio/ui";
import { api, toCard, useLoad, type ApiCampaign, type Options, apiAll } from "../../../../../lib/api";
import { readRole } from "../../../../../lib/role";
import { supabase } from "../../../../../lib/auth";
import { CampaignCard } from "../../../../../features/campaigns/card";
import { BizPending, Confirm, rupees } from "../../../../../features/business/ui";
import { fmtDate } from "../../../../../lib/format";

type Agency = { kind?: "agency" | "brand"; agencyId: string; name: string; role: string; verified?: boolean };
const load = async () => {
  const [me, options] = await Promise.all([api<{ agencies: Agency[] }>("agency", "/me"), api<Options>("agency", "/options")]);
  const agency = me.agencies[0];
  const own = agency ? (await apiAll<{ id: string; prOn?: boolean }>("agency", `/agencies/${agency.agencyId}/campaigns`)).items : [];
  return { agency, own, options };
};
const empty = { title: "", area: "", min: "3000", max: "5000", spots: "2", deadline: "", category: "Food", work: "", followers: "0", followersMax: "", about: "", city: "", visitOn: "", submitBy: "", postBy: "", rights: "", payDays: "", payType: "paid", barter: "", pr: "no", circles: "" };
const quick = ["1 Reel", "2 Stories", "1 Post", "1 YouTube Short"];
const done = { publish: "Campaign published.", pause: "Campaign paused.", resume: "Campaign resumed.", close: "Campaign closed." };
const day = fmtDate;
// The API names fields its own way; errors use the words on the form.
const labels: Record<string, string> = { title: "Campaign title", area: "Area", category: "Category", description: "Description", deliverables: "Deliverables", minFollowers: "Minimum followers", maxFollowers: "Maximum followers", minPaise: "Minimum pay", maxPaise: "Maximum pay", barter: "Creator receives", spots: "Creator spots", city: "City", deadline: "Apply by", visitOn: "Visit date", submitBy: "Submit content by", postBy: "Post by", usageRights: "Usage rights", payWithinDays: "Pay within" };

const loadCircles = () => api<{ items: { id: string; name: string }[] }>("agency", "/circles");

/** Up to three circles where this campaign is shown. */
function CirclePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { data } = useLoad(loadCircles);
  const picked = value ? value.split(",") : [];
  if (!data?.items.length) return null;
  return (<section className="card" aria-label="Circles">
    <h2>Circles (optional)</h2>
    <p className="muted small">Show this campaign in up to 3 circles once it is published.</p>
    <div className="chips" role="group" aria-label="Circles">{data.items.map((c) => {
      const on = picked.includes(c.id);
      return <button key={c.id} type="button" className="chip" aria-pressed={on} disabled={!on && picked.length >= 3} onClick={() => onChange((on ? picked.filter((x) => x !== c.id) : [...picked, c.id]).join(","))}>{c.name}</button>;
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
  const message = useRef<HTMLDivElement>(null);
  const editWanted = useRef(false);
  useEffect(() => { if (result) message.current?.scrollIntoView({ block: "nearest" }); }, [result]);
  if (!data) return <BizPending error={error} retry={reload} title="Post a campaign" stats={false} />;
  const { agency, own, options } = data;
  // Read in the browser only: this form shows after the data has loaded.
  const kind = picked || (typeof location !== "undefined" && readRole() === "brand" ? "brand" : "agency");
  const isBrand = kind === "brand";
  if (!agency) return (<div className="page biz">
    <PageHeader title={isBrand ? "Register your business" : "Register your agency"} sub="You can save drafts straight away. Publishing needs verification." />
    <div className="biz-two">
      {registered ? <section className="card">
        <h2>{isBrand ? "Business registered." : "Agency registered."}</h2>
        <p role="status">Save your first campaign draft now. We will verify your details, and publishing opens once verification is complete.</p>
        <button type="button" className="btn btn-primary" onClick={reload}>Save a draft campaign</button>
      </section> : <form className="card" onSubmit={(e) => {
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
        {account?.name && <label className="field"><span className="label">Your name</span><input className="input" value={account.name} readOnly /></label>}
        {account?.email && <label className="field"><span className="label">Email</span><input className="input" type="email" value={account.email} readOnly /></label>}
        <div className="field">
          <span className="label">Business type</span>
          <div className="seg block" role="group" aria-label="Business type">{([["agency", "Agency"], ["brand", "Brand / local business"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>
        </div>
        <label className="field"><span className="label">{isBrand ? "Brand or business name" : "Agency name"}</span><input className="input" name="name" autoComplete="organization" placeholder="Your business name" required maxLength={80} /></label>
        <label className="field"><span className="label">Area</span><input className="input" name="area" placeholder="Neighbourhood and city" required maxLength={80} /></label>
        <label className="field"><span className="label">Phone or WhatsApp</span><input className="input" name="phone" type="tel" autoComplete="tel" placeholder="+91 " required maxLength={20} /></label>
        <p className="muted small">Used for verification. Not shown publicly.</p>
        {result && <Alert tone="danger" title={result.text} />}
        <button type="submit" className="btn btn-primary" disabled={sending} aria-busy={sending}>{sending ? "Registering" : "Register"}</button>
      </form>}
      <aside className="card"><h2>What happens next</h2><ol className="step-flow">
        {[["Register", "Tell us who you are. It takes a minute."], ["Save drafts", "Draft campaigns straight away, pay and deliverables included."], ["Verification", "We check your business before anything goes live."], ["Publish", "Verified publishers can publish and choose creators."]].map(([head, text], i) =>
          <li key={head} className={registered && !i ? "st done" : "st"}><span className="bubble" aria-hidden>{i + 1}</span><span><b>{head}.</b> {text}</span></li>)}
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
  const failed = (e: Error & { fields?: Record<string, string> }) => setResult({ ok: false, text: e.fields ? Object.entries(e.fields).map(([field, message]) => `${labels[field] ?? field}: ${message}`).join(". ") : e.message });
  const set = (key: keyof typeof f) => (value: string) => { setF((old) => ({ ...old, [key]: value })); setResult(undefined); };
  const count = (key: keyof typeof f, label: string, min: number, max?: number, required = true) => (
    <label className="field"><span className="label">{label}</span><NumberField required={required} min={min} max={max} value={f[key]} onChange={set(key)} /></label>
  );
  const date = (key: keyof typeof f, label: string, required: boolean, min?: string) => <DateField label={label} required={required} min={min} value={f[key]} onChange={set(key)} />;
  const field = (key: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="field"><span className="label">{label}</span><input className="input" required {...props} value={f[key]} onChange={(e) => set(key)(e.target.value)} /></label>
  );
  const clear = () => { setF(empty); setEditing(""); setSaved(""); setFromList(false); };

  function save(event: React.FormEvent) {
    event.preventDefault();
    // Say why nothing was saved; the field in question may be off screen.
    if (invalid) return setResult({ ok: false, text: "Not saved. Fix the fields marked in red, then save again." });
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
      if (action === "publish" && id === editing) { clear(); location.assign("/agency/campaigns?done=publish"); return; }
      setResult({ ok: true, text: done[action] });
      return reload();
    }, failed);
  };
  const edit = (id: string) => { setResult(undefined); Promise.all([api<ApiCampaign>("agency", `/campaigns/${id}`), api<{ circleIds: string[] }>("agency", `/campaigns/${id}/circles`)]).then(([c, t]) => {
    const next = { title: c.title, area: c.area, min: String(c.minPaise / 100), max: String(c.maxPaise / 100), spots: String(c.spots), deadline: c.deadline, category: c.category ?? "Other", work: c.deliverables ?? "", followers: String(c.minFollowers ?? 0), followersMax: c.maxFollowers ? String(c.maxFollowers) : "", about: c.description ?? "", city: c.city ?? "", visitOn: c.visitOn ?? "", submitBy: c.submitBy ?? "", postBy: c.postBy ?? "", rights: c.usageRights ?? "", payDays: c.payWithinDays == null ? "" : String(c.payWithinDays), payType: c.payType ?? "paid", barter: c.barter ?? "", pr: own.find((o) => o.id === id)?.prOn ? "yes" : "no", circles: t.circleIds.join(",") };
    setEditing(id); setF(next); setSaved(JSON.stringify(next)); setFromList(true); window.scrollTo(0, 0);
  }, failed); };

  // The pipeline's Finish brief lands here as ?edit=<id>; there is no second campaign list.
  if (!editWanted.current && typeof location !== "undefined") {
    editWanted.current = true;
    const wanted = new URLSearchParams(location.search).get("edit");
    if (wanted) void Promise.resolve().then(() => edit(wanted));
  }
  const parts = f.work.split("+").map((p) => p.trim()).filter(Boolean);
  const toggle = (item: string) => set("work")((parts.includes(item) ? parts.filter((p) => p !== item) : [...parts, item]).join(" + ").slice(0, 200));
  const finished = [!!(f.title.trim() && f.work.trim()), Number(f.spots) >= 1 && (isBarter ? !!f.barter.trim() : Number(f.max) > 0 && !badRange), !!f.deadline && !badVisit && !badSubmit];
  const now = finished.indexOf(false);
  const dirty = saved !== JSON.stringify(f);
  const unverified = agency.verified === false;
  const incomplete = f.about.trim().length < 30 || !f.work.trim();
  const blocked = unverified ? "Publishing opens once Fusio verifies your business. Your drafts are safe." : !editing || dirty ? "Save your draft first." : incomplete ? "Add a description of at least 30 characters and the deliverables, then save." : "";
  const followersText = maxFollowers === null ? `${Number(f.followers).toLocaleString("en-IN")}+ followers` : `${Number(f.followers).toLocaleString("en-IN")} to ${maxFollowers.toLocaleString("en-IN")} followers`;
  // The same card creators see, filled from the form.
  const card = toCard({ id: agency.verified ? "preview" : "", agencyId: agency.agencyId, agencyName: agency.name, title: f.title || "Your campaign title", area: f.area || "Area", city: f.city, minPaise: payFields.minPaise, maxPaise: payFields.maxPaise, payType: payFields.payType, barter: payFields.barter, spots: Number(f.spots), deadline: f.deadline, category, deliverables: f.work || "Add deliverables", minFollowers: Number(f.followers), maxFollowers });
  const publishable = canPublish && !blocked;
  const errorText = (show: boolean, text: string) => show && <p role="alert" className="err">{text}</p>;

  return (<div className="page biz">
    <PageHeader title={editing ? "Edit campaign" : "Post a campaign"} sub="Creators see what you write here."
      actions={<ButtonLink href="/agency/team" variant="secondary">Manage team</ButtonLink>}>
      <p><Link className="link small" href="/agency/campaigns">Back to campaign pipeline</Link></p>
    </PageHeader>
    {result && <div ref={message} className="biz-result"><Alert tone={result.ok ? "success" : "danger"} title={result.text} /></div>}

    {!canCreate && <EmptyState title="Viewers cannot create campaigns" action={<ButtonLink href="/agency/campaigns">Open campaigns</ButtonLink>}>Your team role is viewer. Ask an owner or admin to change it, or browse the campaigns your team runs.</EmptyState>}
    {canCreate && <div className="biz-create"><div className="biz-create-in">
      <div className="col">
        <ol className="step-flow biz-stepper" aria-label="Progress">{["Details", "Pay & spots", "Dates & terms"].map((label, i) => (
          <li key={label} className={finished[i] ? "done" : i === now ? "now" : ""} aria-current={i === now ? "step" : undefined}><a className={finished[i] ? "st done" : i === now ? "st now" : "st"} href={`#step-${i + 1}`} onClick={(e) => { e.preventDefault(); document.getElementById(`step-${i + 1}`)?.scrollIntoView({ block: "start" }); }}><span className="bubble" aria-hidden>{finished[i] ? "✓" : i + 1}</span>{label}<span className="sr-only">{finished[i] ? ": done" : ""}</span></a></li>
        ))}</ol>
        <div className="card card-tint">
          <h2>{unverified ? "Waiting for verification" : agency.verified ? "Verified business. You can publish." : "Publishing needs verification"}</h2>
          <p className="small">{unverified ? "You can save drafts now. Publishing opens once Fusio verifies you." : "Drafts can be saved at any time."}</p>
        </div>
        <form className="col" onSubmit={save}>
          <section id="step-1" className="card biz-step" aria-label="Campaign details">
            <h2>1. Campaign details</h2>
            <p className="muted small">What creators see first. Keep the title short and clear.</p>
            <div className="biz-fields">
              <div className="full">{field("title", "Campaign title", { maxLength: 120, placeholder: "e.g. Weekend brunch reel at our café" })}</div>
              <Select label="Category" value={category} onChange={set("category")} options={choices([...options.categories, "Other"], category)} />
              {field("area", "Area", { maxLength: 80, placeholder: "Your neighbourhood" })}
              <div className="full"><Textarea label="Description" maxLength={2000} value={f.about} placeholder="What should the creator experience and show?" onChange={(e) => set("about")(e.target.value)} hint="At least 30 characters to publish." /></div>
              <div className="full col tight">
                {field("work", "Deliverables", { maxLength: 200, placeholder: "e.g. 1 Reel + 2 Stories" })}
                <div className="chips" role="group" aria-label="Quick add">{quick.map((q) => <button key={q} type="button" className="chip" aria-pressed={parts.includes(q)} onClick={() => toggle(q)}>{q}</button>)}</div>
              </div>
              <div>{count("followers", "Minimum followers", 0)}</div>
              <div className="col tight">{count("followersMax", "Maximum followers (optional)", 1, undefined, false)}{errorText(badFollowers, "Maximum followers must be at least the minimum.")}</div>
            </div>
          </section>

          <section id="step-2" className="card biz-step" aria-label="Pay and spots">
            <h2>2. Pay and spots</h2>
            <p className="muted small">You pay creators directly. No platform fee today.</p>
            <div className="biz-fields">
              <div className="full seg block" role="group" aria-label="Compensation">{([["paid", "Paid"], ["barter", "Barter"], ["mixed", "Mixed"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={f.payType === id} onClick={() => set("payType")(id)}>{label}</button>)}</div>
              {!isBarter && <div>{count("min", "Minimum pay (₹)", 1, 10_000_000)}</div>}
              {!isBarter && <div className="col tight">{count("max", "Maximum pay (₹)", 1, 10_000_000)}{errorText(badRange, "Maximum pay must be at least the minimum.")}</div>}
              {f.payType !== "paid" && <div className="full">{field("barter", "Creator receives", { maxLength: 300, placeholder: "e.g. Dinner for two" })}</div>}
              {count("spots", "Creator spots", 1, 1000)}
              <Select label="City (optional)" value={f.city} onChange={set("city")} options={[["", "Not set"], ...choices(options.cities, f.city)]} />
            </div>
            <div className="card card-blush">
              <p className="small">Budget estimate</p>
              <b className="money">{isBarter ? "No cash" : rupees(Number(f.spots) * Number(f.max))}</b>
              <p className="small">{isBarter ? "Barter only" : `${Number(f.spots)} spots × ${rupees(Number(f.max))} maximum pay`}. You pay only creators you select.</p>
            </div>
          </section>

          <section id="step-3" className="card biz-step" aria-label="Dates and terms">
            <h2>3. Dates and terms</h2>
            <p className="muted small">Creators see these before applying.</p>
            <div className="biz-fields">
              {date("deadline", "Apply by", true, new Date().toLocaleDateString("en-CA"))}
              {date("visitOn", "Visit date (optional)", false)}
              <div className="col tight">{date("submitBy", "Submit content by (optional)", false, f.visitOn || undefined)}{errorText(badSubmit, "Use a date from the visit up to the posting date.")}</div>
              <div className="col tight">{date("postBy", "Post by (optional)", false, f.submitBy || f.visitOn || undefined)}{errorText(badVisit, "Posting cannot be before the visit.")}</div>
              <div className="full">{field("rights", "Usage rights (optional)", { required: false, maxLength: 500, placeholder: "e.g. We may repost for 3 months" })}</div>
              {!isBarter && <div className="col tight">{count("payDays", "Pay within (days, optional)", 0, 180, false)}<p className="hint">Counted from content approval.</p></div>}
            </div>
          </section>

          <CirclePicker value={f.circles} onChange={set("circles")} />

          {canPublish && <section className="card" aria-label="Invited PR help">
            <h2>PR help (optional)</h2>
            <p className="muted small">An invited PR builds a creator shortlist for you to approve. Invite them from Your campaigns after saving. Approved PRs on Fusio run their own shortlists in PR mode.</p>
            <div className="seg" role="group" aria-label="Invited PR help">{([["no", "No invited PR"], ["yes", "Invite a PR"]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={f.pr === id} onClick={() => set("pr")(id)}>{label}</button>)}</div>
          </section>}

          <div className={publishable ? "row" : "save-bar"}>
            <button type="submit" className={`btn ${publishable && !dirty ? "btn-secondary" : "btn-primary"}`} disabled={busy} aria-busy={busy}>{busy ? "Saving" : editing ? "Save changes" : "Save draft"}</button>
            {editing && <button type="button" className="btn btn-ghost" onClick={() => { if (fromList) { location.assign("/agency/campaigns"); return; } clear(); setResult(undefined); }}>{fromList ? "Cancel editing" : "Start a new campaign"}</button>}
          </div>
        </form>

        {canPublish && <section className={publishable ? "card card-tint biz-publish" : "card"} aria-label="Publish">
          <h2>Ready to publish?</h2>
          <p id="publish-reason" className="muted small">{blocked || "After publishing you cannot edit it. You can pause or close it."}</p>
          <div className="row">
            {blocked
              ? <button type="button" className="btn btn-secondary" disabled aria-describedby="publish-reason">Publish campaign</button>
              : <Confirm variant="primary" size="md" trigger="Publish campaign" title={`Publish ${f.title}?`} onConfirm={() => act(editing, "publish")}>Creators will be able to see it and apply. A published campaign cannot be edited.</Confirm>}
          </div>
        </section>}
      </div>

      <aside className={showPreview ? "biz-preview col open" : "biz-preview col"} aria-label="Creator preview">
        <h2>Creator preview</h2>
        <button type="button" className="btn btn-secondary biz-preview-toggle" aria-expanded={showPreview} onClick={() => setShowPreview(!showPreview)}>{showPreview ? "Hide creator preview" : "Show creator preview"}</button>
        <div className="biz-preview-body col">
          <CampaignCard c={f.deadline ? card : { ...card, deadline: "a date you pick" }} action={false} heading="h3" />
          <dl className="card kv">
            <div><dt>Visit</dt><dd>{f.visitOn ? day(f.visitOn) : "Not stated"}</dd></div>
            <div><dt>Post by</dt><dd>{f.postBy ? day(f.postBy) : "Not stated"}</dd></div>
            <div><dt>Payment</dt><dd>{isBarter ? "No cash" : f.payDays === "" ? "Not stated" : `Within ${f.payDays} days`}</dd></div>
            <div><dt>Spots</dt><dd>{Number(f.spots)}</dd></div>
            <div><dt>Followers</dt><dd>{followersText}</dd></div>
            {f.rights && <div><dt>Usage</dt><dd>{f.rights}</dd></div>}
          </dl>
        </div>
      </aside>
    </div></div>}
  </div>);
}
