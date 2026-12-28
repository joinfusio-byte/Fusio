"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, engagementText, inr, quoteText, ratingText, useLoad, apiAll } from "../../../../lib/api";
import { Pending } from "../../load";
import { Review, type ReviewState } from "../../review";

type Applicant = ReviewState & { avgViews?: number | null; engagementRate?: number | null; creatorId: string; photoUrl?: string | null; deliveryDays?: number | null; bio: string; languages?: string; portfolio: string; fromPaise: number | null; reelPaise?: number | null; storyPaise?: number | null; postPaise?: number | null; creatorRating?: number | null; creatorReviews?: number; id: string; status: string; quotePaise: number; name: string; area: string; niche: string; followers: number; instagram: string; phone?: string; availableOn: string | null; message: string | null };
type Own = { id: string; title: string; status: string; spots: number };
const badge: Record<string, string> = { Applied: "b-applied", Shortlisted: "b-verified", Selected: "b-selected", Rejected: "b-rejected" };
const FILLED = ["Selected", "Content Submitted", "Approved", "Paid"];
// Kept under the API limit of 60 writes a minute.
const BULK_MAX = 30;
const open = (a: Applicant) => a.status === "Applied" || a.status === "Shortlisted";
const noFilters = { status: "", niche: "", followers: "", engagement: "", quote: "", sort: "" };
const load = async () => {
  const me = await api<{ agencies: { agencyId: string }[] }>("agency", "/me");
  const agencyId = me.agencies[0]?.agencyId;
  const campaigns = agencyId ? (await apiAll<Own>("agency", `/agencies/${agencyId}/campaigns`)).items.filter((c) => c.status !== "draft") : [];
  const wanted = sessionStorage.getItem("agency-campaign");
  const campaign = campaigns.find((c) => c.id === wanted) ?? campaigns.find((c) => c.title === "New Restaurant Launch") ?? campaigns[0];
  const list = campaign ? await apiAll<Applicant>("agency", `/agencies/${agencyId}/campaigns/${campaign.id}/applications`) : { items: [] };
  return { campaigns, campaign, list: list.items };
};

export default function Applicants() {
  const [failed, setFailed] = useState("");
  const [f, setF] = useState(noFilters);
  const [picked, setPicked] = useState<string[]>([]);
  const [ticked, setTicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [reported, setReported] = useState<string[]>([]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { campaigns, campaign, list } = data;
  if (!campaign) return <EmptyState title="No published campaign" />;
  const set = (id: string, status: string) => { setFailed(""); api("agency", `/applications/${id}/status`, "PATCH", { status }).then(reload, (x: Error) => setFailed(x.message)); };
  const reportPhoto = (id: string) => { setFailed(""); api("agency", `/applications/${id}/photo/report`, "POST", { reason: "Reported from applicants" }).then(() => setReported((r) => [...r, id]), (x: Error) => setFailed(x.message)); };
  const shown = list.filter((a) => (!f.status || a.status === f.status) && (!f.niche || a.niche === f.niche)
    && (!f.followers || a.followers >= Number(f.followers)) && (!f.engagement || (a.engagementRate ?? -1) >= Number(f.engagement)) && (!f.quote || a.quotePaise <= Number(f.quote) * 100));
  if (f.sort === "quote") shown.sort((a, b) => a.quotePaise - b.quotePaise);
  if (f.sort === "views") shown.sort((a, b) => (b.avgViews ?? -1) - (a.avgViews ?? -1));
  if (f.sort === "engagement") shown.sort((a, b) => (b.engagementRate ?? -1) - (a.engagementRate ?? -1));
  if (f.sort === "followers") shown.sort((a, b) => b.followers - a.followers);
  // Only ticked applicants that are on screen are changed, so a filter never hides part of an action.
  const marked = shown.filter((a) => open(a) && ticked.includes(a.id));
  const toShortlist = marked.filter((a) => a.status === "Applied");
  // One at a time, stopping at the first refusal.
  const bulk = async (targets: Applicant[], status: string) => {
    setFailed(""); setBusy(true);
    let done = 0;
    try {
      for (const a of targets) { await api("agency", `/applications/${a.id}/status`, "PATCH", { status }); done++; }
      setTicked([]);
    } catch (x) {
      setFailed(`${done} of ${targets.length} updated. ${(x as Error).message}`);
    }
    await reload();
    setBusy(false);
  };
  const compared = picked.map((id) => list.find((a) => a.id === id)).filter((a): a is Applicant => !!a);
  const pick = (key: keyof typeof noFilters, label: string, values: string[]) => (
    <label>{label}<select className="input" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })}><option value="">All</option>{values.map((v) => <option key={v}>{v}</option>)}</select></label>
  );
  const number = (key: "followers" | "engagement" | "quote", label: string) => (
    <label>{label}<input className="input" type="number" min="0" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} /></label>
  );
  return (<>
    <h1>Applicants · {campaign.title}</h1>
    <Link className="btn btn-soft" href="/agency/notifications">Agency notifications</Link>
    <Link className="btn btn-outline" href="/agency/deliverables">Review deliverables</Link>
    <label>Campaign<select className="input" value={campaign.id} onChange={(e) => { sessionStorage.setItem("agency-campaign", e.target.value); setF(noFilters); setPicked([]); setTicked([]); void reload(); }}>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <p role="status">{list.filter((a) => FILLED.includes(a.status)).length} of {campaign.spots} spots filled</p>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!list.length && <EmptyState title="No applicants yet" />}
    {list.length > 0 && <section className="card col" aria-label="Filter applicants">
      <div className="grid g3">
        {pick("status", "Status", [...new Set(list.map((a) => a.status))])}
        {pick("niche", "Niche", [...new Set(list.map((a) => a.niche))])}
        {number("followers", "Followers at least")}
        {number("engagement", "Engagement at least (%)")}
        {number("quote", "Quote up to (₹)")}
        <label>Sort by<select className="input" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value })}><option value="">Default order</option><option value="quote">Lowest quote</option><option value="followers">Most followers</option><option value="views">Most reel views</option><option value="engagement">Highest engagement</option></select></label>
      </div>
      <p className="muted small">Showing {shown.length} of {list.length}. Tick two or three applicants to compare them.</p>
    </section>}
    {shown.some(open) && <section className="card col" aria-label="Bulk actions">
      <p className="muted small">{marked.length} ticked for a bulk action, up to {BULK_MAX}.</p>
      <div className="row">
        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => setTicked(shown.filter(open).slice(0, BULK_MAX).map((a) => a.id))}>Tick all shown</button>
        {marked.length > 0 && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setTicked([])}>Untick all</button>}
        {toShortlist.length > 0 && <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void bulk(toShortlist, "Shortlisted")}>Shortlist ticked ({toShortlist.length})</button>}
        {marked.length > 0 && !busy && <ConfirmDialog trigger={`Reject ticked (${marked.length})`} title={`Reject ${marked.length} applicants?`} onConfirm={() => void bulk(marked, "Rejected")}>They will see their applications as rejected.</ConfirmDialog>}
      </div>
    </section>}
    {compared.length > 1 && <section className="card col" aria-label="Comparison">
      <h2>Comparison</h2>
      <div className={`grid ${compared.length === 3 ? "g3" : "g2"}`}>{compared.map((a) => (
        <div key={a.id} className="col">
          <h3>{a.name}</h3>
          <dl className="col">
          {([["Quote", quoteText(a.quotePaise)], ["Followers (self-reported)", a.followers.toLocaleString("en-IN")], ["Average reel views (self-reported)", a.avgViews?.toLocaleString("en-IN") ?? "Not given"], ["Engagement (self-reported)", a.engagementRate != null ? `${a.engagementRate}%` : "Not given"], ["Rates from", a.fromPaise === null ? "Not given" : inr(a.fromPaise)], ["Rating", ratingText(a.creatorRating, a.creatorReviews)], ["Niche", a.niche], ["Area", a.area], ["Languages", a.languages || "Not given"], ["Available from", a.availableOn ?? "Not given"], ["Instagram", a.instagram ? `@${a.instagram}` : "Not given"], ["Status", a.status]] as const).map(([label, value]) => (
            <div key={label}><dt className="muted small">{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        </div>
      ))}</div>
      <button type="button" className="btn btn-ghost" onClick={() => setPicked([])}>Clear comparison</button>
    </section>}
    {list.length > 0 && !shown.length && <EmptyState title="No applicants match"><button type="button" className="btn btn-primary" onClick={() => setF(noFilters)}>Clear filters</button></EmptyState>}
    <div className="grid g2">{shown.map((a) => (
      <article key={a.id} className="card col">
        {a.photoUrl && <img className="avatar lg" src={a.photoUrl} alt={`Photo of ${a.name}`} style={{ objectFit: "cover" }} />}
        {a.photoUrl && (reported.includes(a.id) ? <p role="status" className="muted small">Photo reported.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => reportPhoto(a.id)}>Report photo</button>)}
        <div className="row" style={{ justifyContent: "space-between" }}><h2>{a.name}</h2><span className={`badge ${badge[a.status] ?? "b-closed"}`}>{a.status}</span></div>
        <p>{a.followers.toLocaleString("en-IN")} followers · {a.niche} · {a.area} · Quote {quoteText(a.quotePaise)}</p>
        {engagementText(a) && <p>{engagementText(a)} (self-reported)</p>}
        <p className="muted small">{ratingText(a.creatorRating, a.creatorReviews)}</p>
        <Link className="btn btn-soft btn-sm" href={`/agency/creators/${a.creatorId}`}>View profile</Link>
        {a.instagram && <p><a href={`https://www.instagram.com/${a.instagram}/`} target="_blank" rel="noreferrer">@{a.instagram} on Instagram</a></p>}
        {a.languages && <p style={{ overflowWrap: "anywhere" }}>Languages: {a.languages}</p>}
        {a.bio && <p style={{ overflowWrap: "anywhere" }}>{a.bio}</p>}
        {a.portfolio && <ul className="col">{a.portfolio.split("\n").map((url) => <li key={url} style={{ overflowWrap: "anywhere" }}><a href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul>}
        {a.fromPaise !== null && <p>Rates from {inr(a.fromPaise)}{[["Reel", a.reelPaise], ["Story", a.storyPaise], ["Post", a.postPaise]].map(([label, value]) => (typeof value === "number" ? ` · ${label} ${inr(value)}` : ""))}</p>}
        <p className="muted">{a.phone ? `Phone: ${a.phone}` : "Contact hidden"}</p>
        {a.availableOn && <p>Available from {a.availableOn}</p>}
        {a.deliveryDays && <p>Delivers in {a.deliveryDays} days</p>}
        {a.message && <p style={{ overflowWrap: "anywhere" }}>{a.message}</p>}
        {(a.status === "Paid" || (a.status === "Approved" && !a.quotePaise)) && <Review side="agency" applicationId={a.id} about={a.name} review={a} onSaved={reload} />}
        <label className="check"><input type="checkbox" checked={picked.includes(a.id)} disabled={!picked.includes(a.id) && picked.length >= 3} onChange={(e) => setPicked(e.target.checked ? [...picked, a.id] : picked.filter((id) => id !== a.id))} />Compare</label>
        {open(a) && <label className="check"><input type="checkbox" checked={ticked.includes(a.id)} disabled={busy || (!ticked.includes(a.id) && ticked.length >= BULK_MAX)} onChange={(e) => setTicked(e.target.checked ? [...ticked, a.id] : ticked.filter((id) => id !== a.id))} />Bulk action</label>}
        <div className="row">
          {a.status === "Applied" && <button className="btn btn-primary" onClick={() => set(a.id, "Shortlisted")}>Shortlist</button>}
          {a.status === "Shortlisted" && <ConfirmDialog trigger="Select" title={`Select ${a.name}?`} onConfirm={() => set(a.id, "Selected")}>This unlocks their contact details. Filling the last spot closes all other waiting applications.</ConfirmDialog>}
          {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog trigger="Reject" title={`Reject ${a.name}?`} onConfirm={() => set(a.id, "Rejected")}>They will see the application as rejected.</ConfirmDialog>}
        </div>
      </article>
    ))}</div>
  </>);
}
