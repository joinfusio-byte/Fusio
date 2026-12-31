"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, EmptyState, NumberField, Select } from "@fusio/ui";
import { deriveStep } from "@fusio/types";
import { api, engagementText, inr, quoteText, ratingText, useLoad, apiAll, followerSource, isSynced } from "../../../../../lib/api";
import { BULK_MAX, canPick, comparedApplicants, isOpen, markedApplicants, noFilters, shownApplicants } from "../../../../../lib/applicants";
import { Pending } from "../../../load";
import { Review, type ReviewState } from "../../../review";

type Applicant = ReviewState & { termsAcceptedAt?: string | null; postedAt?: string | null; verifiedAt?: string | null; paidAt?: string | null; exitReason?: string | null; instagramVerified?: boolean; followersCheckedOn?: string | null; avgViews?: number | null; engagementRate?: number | null; creatorId: string; photoUrl?: string | null; deliveryDays?: number | null; bio: string; languages?: string; portfolio: string; fromPaise: number | null; reelPaise?: number | null; storyPaise?: number | null; postPaise?: number | null; creatorRating?: number | null; creatorReviews?: number; id: string; status: string; quotePaise: number; name: string; area: string; niche: string; followers: number; instagram: string; phone?: string; availableOn: string | null; message: string | null };
type Own = { id: string; title: string; status: string; spots: number };
const badge: Record<string, string> = { Applied: "b-applied", Shortlisted: "b-verified", Selected: "b-selected", Rejected: "b-rejected" };
const FILLED = ["Selected", "Content Submitted", "Approved", "Paid"];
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
  const [opened, setOpened] = useState<string[]>([]);
  const [filtering, setFiltering] = useState(false);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { campaigns, campaign, list } = data;
  if (!campaign) return <EmptyState title="No published campaign"><p>Publish a campaign and its applicants will appear here.</p><Link className="btn btn-primary" href="/agency/campaigns">Open campaigns</Link></EmptyState>;
  const set = (id: string, status: string) => { setFailed(""); api("agency", `/applications/${id}/status`, "PATCH", { status }).then(reload, (x: Error) => setFailed(x.message)); };
  const reportPhoto = (id: string) => { setFailed(""); api("agency", `/applications/${id}/photo/report`, "POST", { reason: "Reported from applicants" }).then(() => setReported((r) => [...r, id]), (x: Error) => setFailed(x.message)); };
  const shown = shownApplicants(list, f);
  const marked = markedApplicants(shown, ticked);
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
  const compared = comparedApplicants(list, picked);
  const filled = list.filter((a) => FILLED.includes(a.status)).length;
  const rows = (a: Applicant): [string, string][] => [["Quote", quoteText(a.quotePaise)], ["Followers", `${a.followers.toLocaleString("en-IN")} (${followerSource(a.followersCheckedOn)})`], [`Average reel views (${isSynced(a.followersCheckedOn) ? "synced from Instagram" : "self-reported"})`, a.avgViews?.toLocaleString("en-IN") ?? "Not given"], ["Engagement (self-reported)", a.engagementRate != null ? `${a.engagementRate}%` : "Not given"], ["Rates from", a.fromPaise === null ? "Not given" : inr(a.fromPaise)], ["Rating", ratingText(a.creatorRating, a.creatorReviews)], ["Niche", a.niche], ["Area", a.area], ["Languages", a.languages || "Not given"], ["Available from", a.availableOn ?? "Not given"], ["Instagram", a.instagram ? `@${a.instagram}` : "Not given"], ["Status", deriveStep(a).label]];
  const pick = (key: keyof typeof noFilters, label: string, values: (string | readonly [string, string])[]) => (
    <Select label={label} value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} options={[["", "All"], ...values.map((v) => (typeof v === "string" ? [v, v] as const : v))]} />
  );
  const number = (key: "followers" | "engagement" | "quote", label: string) => (
    <label>{label}<NumberField min={0} decimal value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} /></label>
  );
  return (<div className="ap">
    <header className="bz-hero">
      <h1>Applicants · {campaign.title}</h1>
      <p role="status">{filled} of {campaign.spots} spots filled</p>
      <progress max={campaign.spots} value={filled} aria-hidden />
      <Select label="Campaign" value={campaign.id} onChange={(v) => { sessionStorage.setItem("agency-campaign", v); setF(noFilters); setPicked([]); setTicked([]); void reload(); }} options={campaigns.map((c) => [c.id, c.title] as const)} />
    </header>
    {failed && <p role="alert" className="msg err">{failed}</p>}
    {!list.length && <EmptyState title="No applicants yet"><p>Share your campaign so creators can apply. New applicants appear here.</p><Link className="btn btn-primary" href="/agency/campaigns">Open campaigns</Link></EmptyState>}
    {list.length > 0 && <button type="button" className="btn btn-outline ap-toggle" aria-expanded={filtering} onClick={() => setFiltering(!filtering)}>{filtering ? "Hide filters" : "Show filters"}</button>}
    <div className="ap-layout">
    {list.length > 0 && <section className={filtering ? "card ap-filters open" : "card ap-filters"} aria-label="Filter applicants">
        {pick("status", "Status", [...new Set(list.map((a) => a.status))].map((s) => [s, deriveStep({ status: s }).label] as const))}
        {pick("niche", "Niche", [...new Set(list.map((a) => a.niche))])}
        {number("followers", "Followers at least")}
        {number("engagement", "Engagement at least (%)")}
        {number("quote", "Quote up to (₹)")}
        <Select label="Sort by" value={f.sort} onChange={(sort) => setF({ ...f, sort })} options={[["", "Default order"], ["quote", "Lowest quote"], ["followers", "Most followers"], ["views", "Most reel views"], ["engagement", "Highest engagement"]]} />
      <p className="muted small">Showing {shown.length} of {list.length}. Tick two or three applicants to compare them.</p>
    </section>}
    <div>
    {shown.some(isOpen) && <section className="ap-bulk" aria-label="Bulk actions">
      <p className="muted small">{marked.length} ticked, up to {BULK_MAX}.</p>
        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => setTicked(shown.filter(isOpen).slice(0, BULK_MAX).map((a) => a.id))}>Tick all shown</button>
        {marked.length > 0 && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setTicked([])}>Untick all</button>}
        {toShortlist.length > 0 && <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void bulk(toShortlist, "Shortlisted")}>Shortlist ticked ({toShortlist.length})</button>}
        {marked.length > 0 && !busy && <ConfirmDialog trigger={`Reject ticked (${marked.length})`} title={`Reject ${marked.length} applicants?`} onConfirm={() => void bulk(marked, "Rejected")}>They will see their applications as rejected.</ConfirmDialog>}
    </section>}
    {compared.length > 1 && <section className="ap-compare" aria-label="Comparison">
      <table>
        <thead><tr><th scope="col">Comparison</th>{compared.map((a) => <th key={a.id} scope="col">{a.name}</th>)}</tr></thead>
        <tbody>{rows(compared[0]!).map(([label], i) => <tr key={i}><th scope="row">{i === 2 ? "Average reel views" : label}</th>{compared.map((a) => <td key={a.id}>{rows(a)[i]![1]}{i === 2 && ` (${isSynced(a.followersCheckedOn) ? "synced" : "self-reported"})`}</td>)}</tr>)}</tbody>
      </table>
      <button type="button" className="btn btn-ghost" onClick={() => setPicked([])}>Clear comparison</button>
    </section>}
    {list.length > 0 && !shown.length && <EmptyState title="No applicants match"><button type="button" className="btn btn-primary" onClick={() => setF(noFilters)}>Clear filters</button></EmptyState>}
    <div className="grid g2 applicants">{shown.map((a) => {
      const more = opened.includes(a.id);
      return (
        <article key={a.id} className="card col">
          <div className="who-line">
            {a.photoUrl && <img className="avatar object-cover" loading="lazy" decoding="async" src={a.photoUrl} alt={`Photo of ${a.name}`} />}
            <div><h2>{a.name}</h2><p className="muted small">{a.niche} · {a.area}</p></div>
            <span className={`badge ${badge[a.status] ?? "b-closed"}`}>{deriveStep(a).label}</span>
          </div>
          <p><b>{quoteText(a.quotePaise)}</b> · {a.followers.toLocaleString("en-IN")} followers <span className="muted small">({followerSource(a.followersCheckedOn)})</span></p>
          <p className="muted small">{ratingText(a.creatorRating, a.creatorReviews)}</p>
          {a.phone && <p>Phone: {a.phone}</p>}
          {a.exitReason && ["Rejected", "Withdrawn", "Closed", "Cancelled"].includes(a.status) && <p className="muted small">{a.status} — {a.exitReason}</p>}
          {a.status === "Approved" && !a.postedAt && <button type="button" className="btn btn-primary" onClick={() => { setFailed(""); api("agency", `/applications/${a.id}/posted`, "POST", {}).then(reload, (x: Error) => setFailed(x.message)); }}>Mark as posted</button>}
          {a.status === "Approved" && a.postedAt && !a.verifiedAt && <button type="button" className="btn btn-primary" onClick={() => { setFailed(""); api("agency", `/applications/${a.id}/verified`, "POST").then(reload, (x: Error) => setFailed(x.message)); }}>Mark as verified</button>}
          {(a.status === "Paid" || (a.status === "Approved" && !a.quotePaise)) && <Review side="agency" applicationId={a.id} about={a.name} review={a} onSaved={reload} />}
          {more && <div className="col more" id={`more-${a.id}`}>
            {a.message && <p className="break-all">{a.message}</p>}
            {engagementText(a) && <p>{engagementText(a)} ({isSynced(a.followersCheckedOn) ? "synced from Instagram" : "self-reported"})</p>}
            {a.instagram && <p><a href={`https://www.instagram.com/${a.instagram}/`} target="_blank" rel="noreferrer">@{a.instagram} on Instagram</a>{a.instagramVerified && <> <span className="badge b-selected">Verified</span></>}</p>}
            {a.languages && <p className="break-all">Languages: {a.languages}</p>}
            {a.bio && <p className="break-all">{a.bio}</p>}
            {a.portfolio && <ul className="col">{a.portfolio.split("\n").map((url) => <li key={url} className="break-all"><a href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul>}
            {a.fromPaise !== null && <p>Rates from {inr(a.fromPaise)}{[["Reel", a.reelPaise], ["Story", a.storyPaise], ["Post", a.postPaise]].map(([label, value]) => (typeof value === "number" ? ` · ${label} ${inr(value)}` : ""))}</p>}
            {!a.phone && <p className="muted">Contact hidden — available after Selected</p>}
            {a.availableOn && <p>Available from {a.availableOn}</p>}
            {a.deliveryDays && <p>Delivers in {a.deliveryDays} days</p>}
            <div className="row">
              <Link className="btn btn-soft btn-sm" href={`/agency/creators/${a.creatorId}`}>View profile</Link>
              {a.photoUrl && (reported.includes(a.id) ? <p role="status" className="muted small">Photo reported.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => reportPhoto(a.id)}>Report photo</button>)}
            </div>
          </div>}
          <button type="button" className="btn btn-ghost btn-sm more-toggle" aria-expanded={more} aria-controls={more ? `more-${a.id}` : undefined} onClick={() => setOpened(more ? opened.filter((id) => id !== a.id) : [...opened, a.id])}>{more ? "Show less" : "Show more"}</button>
          <div className="row">
            <label className="check"><input type="checkbox" checked={picked.includes(a.id)} disabled={!canPick(picked, a.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, a.id] : picked.filter((id) => id !== a.id))} />Compare</label>
            {isOpen(a) && <label className="check"><input type="checkbox" checked={ticked.includes(a.id)} disabled={busy || (!ticked.includes(a.id) && ticked.length >= BULK_MAX)} onChange={(e) => setTicked(e.target.checked ? [...ticked, a.id] : ticked.filter((id) => id !== a.id))} />Bulk action</label>}
          </div>
          {isOpen(a) && <div className="row">
            {a.status === "Applied" && <button type="button" className="btn btn-primary" onClick={() => set(a.id, "Shortlisted")}>Shortlist</button>}
            {a.status === "Shortlisted" && <ConfirmDialog trigger="Select" title={`Select ${a.name}?`} onConfirm={() => set(a.id, "Selected")}>This unlocks their contact details. Filling the last spot closes all other waiting applications.</ConfirmDialog>}
            {(a.status === "Applied" || a.status === "Shortlisted") && <ConfirmDialog trigger="Reject" title={`Reject ${a.name}?`} onConfirm={() => set(a.id, "Rejected")}>They will see the application as rejected.</ConfirmDialog>}
          </div>}
        </article>
      );
    })}</div>
    </div>
    </div>
  </div>);
}
