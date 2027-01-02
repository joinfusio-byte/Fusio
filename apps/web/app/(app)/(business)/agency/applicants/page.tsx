"use client";
import Link from "next/link";
import { useState } from "react";
import { Alert, Avatar, Badge, ButtonLink, DummyBadge, EmptyState, NumberField, PageHeader, Select, SlidersHorizontal, Thread, type BadgeTone } from "@fusio/ui";
import { deriveStep } from "@fusio/types/steps";
import { api, engagementText, inr, quoteText, ratingText, useLoad, apiAll, followerSource, isSynced } from "../../../../../lib/api";
import { BULK_MAX, canPick, comparedApplicants, isOpen, markedApplicants, noFilters, shownApplicants } from "../../../../../lib/applicants";
import { isDummy } from "../../../../../lib/dummy";
import { appStep, BizPending, Confirm, Sheet, useWide } from "../../../../../features/business/ui";
import { Review, type ReviewState } from "../../../review";

type Applicant = ReviewState & { termsAcceptedAt?: string | null; postedAt?: string | null; verifiedAt?: string | null; paidAt?: string | null; exitReason?: string | null; instagramVerified?: boolean; followersCheckedOn?: string | null; avgViews?: number | null; engagementRate?: number | null; creatorId: string; photoUrl?: string | null; deliveryDays?: number | null; bio: string; languages?: string; portfolio: string; fromPaise: number | null; reelPaise?: number | null; storyPaise?: number | null; postPaise?: number | null; creatorRating?: number | null; creatorReviews?: number; id: string; status: string; quotePaise: number; name: string; area: string; niche: string; followers: number; instagram: string; phone?: string; availableOn: string | null; message: string | null };
type Own = { id: string; title: string; status: string; spots: number };
const EXITS = ["Rejected", "Withdrawn", "Closed", "Cancelled"];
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

const badgeTone = (status: string): BadgeTone => status === "Selected" || status === "Approved" ? "verified" : status === "Paid" ? "paid" : status === "Rejected" || status === "Cancelled" ? "danger" : status === "Withdrawn" || status === "Closed" ? "neutral" : "info";

/** One sentence under the thread: who acts next. */
function whoActs(a: Applicant) {
  if (a.status === "Applied") return "Your turn: shortlist or reject";
  if (a.status === "Shortlisted") return "Your turn: select or reject";
  if (a.status === "Selected") return "Waiting for their draft";
  if (a.status === "Content Submitted") return "Their draft is in Deliverables";
  if (a.status === "Approved") return a.verifiedAt ? (a.quotePaise ? "Your turn: record payment" : "Nothing left to do") : a.postedAt ? "Your turn: verify the post" : "Waiting for the live post";
  return "Nothing left to do";
}

export default function Applicants() {
  const [failed, setFailed] = useState("");
  const [f, setF] = useState(noFilters);
  const [picked, setPicked] = useState<string[]>([]);
  const [ticked, setTicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [reported, setReported] = useState<string[]>([]);
  const [opened, setOpened] = useState<string[]>([]);
  const [filtering, setFiltering] = useState(false);
  const wide = useWide();
  const { data, error, reload } = useLoad(load);
  if (!data) return <BizPending error={error} retry={reload} title="Applicants" stats={false} />;
  const { campaigns, campaign, list } = data;
  if (!campaign) return <div className="page biz"><PageHeader title="Applicants" /><EmptyState title="No published campaign" action={<ButtonLink href="/agency/campaigns">Open campaigns</ButtonLink>}>Publish a campaign and its applicants will appear here.</EmptyState></div>;
  const set = (id: string, status: string) => { setFailed(""); api("agency", `/applications/${id}/status`, "PATCH", { status }).then(reload, (x: Error) => setFailed(x.message)); };
  const mark = (id: string, step: "posted" | "verified") => { setFailed(""); api("agency", `/applications/${id}/${step}`, "POST", step === "posted" ? {} : undefined).then(reload, (x: Error) => setFailed(x.message)); };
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
    <label className="field"><span className="label">{label}</span><NumberField min={0} decimal value={f[key]} onChange={(v) => setF({ ...f, [key]: v })} /></label>
  );
  const active = [f.status, f.niche, f.followers, f.engagement, f.quote].filter(Boolean).length;
  const filters = <>
    {pick("status", "Status", [...new Set(list.map((a) => a.status))].map((s) => [s, deriveStep({ status: s }).label] as const))}
    {pick("niche", "Niche", [...new Set(list.map((a) => a.niche))])}
    {number("followers", "Followers at least")}
    {number("engagement", "Engagement at least (%)")}
    {number("quote", "Quote up to (₹)")}
    <Select label="Sort by" value={f.sort} onChange={(sort) => setF({ ...f, sort })} options={[["", "Default order"], ["quote", "Lowest quote"], ["followers", "Most followers"], ["views", "Most reel views"], ["engagement", "Highest engagement"]]} />
  </>;
  const summary = <p className="muted small">Showing {shown.length} of {list.length}. Tick two or three applicants to compare them.</p>;

  return (<div className="page biz">
    <PageHeader title="Applicants" sub={<span role="status">{campaign.title} · {filled} of {campaign.spots} spots filled</span>}>
      <div className="progress" aria-hidden><span style={{ width: `${campaign.spots ? Math.min(100, (filled / campaign.spots) * 100) : 0}%` }} /></div>
    </PageHeader>
    <div className="biz-switch"><Select label="Campaign" value={campaign.id} onChange={(v) => { sessionStorage.setItem("agency-campaign", v); setF(noFilters); setPicked([]); setTicked([]); void reload(); }} options={campaigns.map((c) => [c.id, c.title] as const)} /></div>
    {failed && <Alert tone="danger" title={failed} />}
    {!list.length && <EmptyState title="No applicants yet" action={<ButtonLink href="/agency/campaigns">Open campaigns</ButtonLink>}>Share your campaign so creators can apply. New applicants appear here.</EmptyState>}
    {list.length > 0 && <div className="biz-filtered">
      {wide === true && <aside className="card biz-aside" aria-label="Filter applicants">{filters}{summary}</aside>}
      <div className="col">
        {wide === false && <>
          <button type="button" className="btn btn-secondary" aria-haspopup="dialog" onClick={() => setFiltering(true)}><SlidersHorizontal aria-hidden />Filters and sort{active > 0 && ` (${active})`}</button>
          <Sheet open={filtering} onOpenChange={setFiltering} title="Filters and sort" footer={<>
            <button type="button" className="btn btn-primary" onClick={() => setFiltering(false)}>Show {shown.length} {shown.length === 1 ? "applicant" : "applicants"}</button>
            {(active > 0 || f.sort) && <button type="button" className="btn btn-ghost" onClick={() => setF(noFilters)}>Clear all</button>}
          </>}>{filters}</Sheet>
          {summary}
        </>}
        {shown.some(isOpen) && <section className={marked.length ? "card card-tint biz-bulk" : "row"} aria-label="Bulk actions">
          {marked.length > 0 && <p className="small">{marked.length} ticked, up to {BULK_MAX}.</p>}
          <div className="row">
            <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => setTicked(shown.filter(isOpen).slice(0, BULK_MAX).map((a) => a.id))}>Tick all shown</button>
            {marked.length > 0 && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setTicked([])}>Untick all</button>}
            {toShortlist.length > 0 && <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void bulk(toShortlist, "Shortlisted")}>Shortlist ticked ({toShortlist.length})</button>}
            {marked.length > 0 && !busy && <Confirm variant="danger-soft" danger trigger={`Reject ticked (${marked.length})`} title={`Reject ${marked.length} applicants?`} onConfirm={() => void bulk(marked, "Rejected")}>They will see their applications as rejected.</Confirm>}
          </div>
        </section>}
        {compared.length > 1 && <section className="col tight" aria-label="Comparison">
          <div className="table-wrap">
            <table className="table biz-compare">
              <thead><tr><th scope="col">Comparison</th>{compared.map((a) => <th key={a.id} scope="col">{a.name}</th>)}</tr></thead>
              <tbody>{rows(compared[0]!).map(([label], i) => <tr key={i}><th scope="row">{i === 2 ? "Average reel views" : label}</th>{compared.map((a) => <td key={a.id}>{rows(a)[i]![1]}{i === 2 && ` (${isSynced(a.followersCheckedOn) ? "synced" : "self-reported"})`}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <div className="row"><button type="button" className="btn btn-ghost btn-sm" onClick={() => setPicked([])}>Clear comparison</button></div>
        </section>}
        {!shown.length && <EmptyState title="No applicants match" action={<button type="button" className="btn btn-primary" onClick={() => setF(noFilters)}>Clear filters</button>} />}
        <div className="biz-grid">{shown.map((a) => {
          const more = opened.includes(a.id);
          const step = appStep(a);
          return (
            <article key={a.id} className="card">
              <div className="biz-person">
                {a.photoUrl ? <span className="avatar lg"><img loading="lazy" decoding="async" src={a.photoUrl} alt={`Photo of ${a.name}`} /></span> : <Avatar name={a.name} size="lg" />}
                <div><h2>{a.name}</h2><p className="muted small">{a.niche} · {a.area}</p></div>
                <div className="biz-badges">{isDummy(a.id) && <DummyBadge />}<Badge tone={badgeTone(a.status)}>{deriveStep(a).label}</Badge></div>
              </div>
              <p className="biz-camp-pay"><span className="money">{quoteText(a.quotePaise)}</span><span className="small muted">{a.followers.toLocaleString("en-IN")} followers ({followerSource(a.followersCheckedOn)})</span></p>
              <p className="muted small">{ratingText(a.creatorRating, a.creatorReviews)}</p>
              <Thread at={step.at} ended={step.ended} label={<b>{whoActs(a)}</b>} />
              {a.phone && <p>Phone: {a.phone}</p>}
              {a.exitReason && EXITS.includes(a.status) && <p className="muted small">{a.status} - {a.exitReason}</p>}
              {a.status === "Approved" && !a.postedAt && <button type="button" className="btn btn-soft" onClick={() => mark(a.id, "posted")}>Mark as posted</button>}
              {a.status === "Approved" && a.postedAt && !a.verifiedAt && <button type="button" className="btn btn-soft" onClick={() => mark(a.id, "verified")}>Mark as verified</button>}
              {(a.status === "Paid" || (a.status === "Approved" && !a.quotePaise)) && <Review side="agency" applicationId={a.id} about={a.name} review={a} onSaved={reload} />}
              {more && <div className="col tight" id={`more-${a.id}`}>
                {a.message && <p>{a.message}</p>}
                {engagementText(a) && <p>{engagementText(a)} ({isSynced(a.followersCheckedOn) ? "synced from Instagram" : "self-reported"})</p>}
                {a.instagram && <p><a className="link" href={`https://www.instagram.com/${a.instagram}/`} target="_blank" rel="noreferrer">@{a.instagram} on Instagram</a>{a.instagramVerified && <> <Badge tone="verified">Verified</Badge></>}</p>}
                {a.languages && <p>Languages: {a.languages}</p>}
                {a.bio && <p>{a.bio}</p>}
                {a.portfolio && <ul className="col tight">{a.portfolio.split("\n").map((url) => <li key={url}><a className="link" href={url} target="_blank" rel="noreferrer">{url}</a></li>)}</ul>}
                {a.fromPaise !== null && <p>Rates from {inr(a.fromPaise)}{[["Reel", a.reelPaise], ["Story", a.storyPaise], ["Post", a.postPaise]].map(([label, value]) => (typeof value === "number" ? ` · ${label} ${inr(value)}` : ""))}</p>}
                {!a.phone && <p className="muted small">Contact hidden - available after Selected</p>}
                {a.availableOn && <p>Available from {a.availableOn}</p>}
                {a.deliveryDays && <p>Delivers in {a.deliveryDays} days</p>}
                <div className="row">
                  <Link className="btn btn-soft btn-sm" href={`/agency/creators/${a.creatorId}`}>View profile</Link>
                  {a.photoUrl && (reported.includes(a.id) ? <p role="status" className="muted small">Photo reported.</p> : <button type="button" className="btn btn-ghost btn-sm" onClick={() => reportPhoto(a.id)}>Report photo</button>)}
                </div>
              </div>}
              <div className="row between">
                <div className="biz-ticks">
                  <label className="check"><input type="checkbox" checked={picked.includes(a.id)} disabled={!canPick(picked, a.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, a.id] : picked.filter((id) => id !== a.id))} />Compare</label>
                  {isOpen(a) && <label className="check"><input type="checkbox" checked={ticked.includes(a.id)} disabled={busy || (!ticked.includes(a.id) && ticked.length >= BULK_MAX)} onChange={(e) => setTicked(e.target.checked ? [...ticked, a.id] : ticked.filter((id) => id !== a.id))} />Bulk action</label>}
                </div>
                <button type="button" className="btn btn-ghost btn-sm" aria-expanded={more} aria-controls={more ? `more-${a.id}` : undefined} onClick={() => setOpened(more ? opened.filter((id) => id !== a.id) : [...opened, a.id])}>{more ? "Show less" : "Show more"}</button>
              </div>
              {isOpen(a) && <div className="row">
                {a.status === "Applied" && <button type="button" className="btn btn-soft" onClick={() => set(a.id, "Shortlisted")}>Shortlist</button>}
                {a.status === "Shortlisted" && <Confirm variant="soft" size="md" trigger="Select" title={`Select ${a.name}?`} onConfirm={() => set(a.id, "Selected")}>This unlocks their contact details. Filling the last spot closes all other waiting applications.</Confirm>}
                <Confirm variant="secondary" size="md" danger trigger="Reject" title={`Reject ${a.name}?`} onConfirm={() => set(a.id, "Rejected")}>They will see the application as rejected.</Confirm>
              </div>}
            </article>
          );
        })}</div>
      </div>
    </div>}
  </div>);
}
