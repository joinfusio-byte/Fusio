"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClipboardList, ConfirmDialog, EmptyState, ListChecks, NumberField, ShieldCheck, SlidersHorizontal, Tabs, Users } from "@fusio/ui";
import { Shortcuts, type Shortcut } from "../../../../features/shell/home-kit";
import { api, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { PushToggle } from "../../push-toggle";
import { AdminPrQueue } from "../../../../features/pr-role/ui";
import { loadPrRequests } from "../../../../features/pr-role/api";
import "../../../../features/admin/admin.css";
import { fmtDateTime } from "../../../../lib/format";

type Queue = { limits?: Partial<Record<"creator" | "agency", number>>; instagram?: { userId: string; name: string; handle: string; code: string; followers: number; verified: boolean }[]; counts?: Record<"people" | "newPeople" | "creators" | "agencies" | "verifiedAgencies" | "publishedCampaigns" | "applications" | "finishedWork", number>; agencies: { id: string; name: string; kind?: string; category?: string; approvalStatus?: string; rejectionReason?: string | null; panLast4?: string | null; panSeen?: boolean; proofUploaded?: boolean; plan?: string }[]; reports: { id: string; reason: string; kind: string; body: string; imageUrl?: string | null }[]; errors: { id: string; name: string; path: string; requestId: string; createdAt: string }[]; suspended: { id: string; name: string }[]; activity?: { id: string; action: string; actorName: string; entityId: string; createdAt: string }[] };
const load = () => api<Queue>("admin", "/admin/queue");

const shortcuts: Shortcut[] = [
  ["/admin/lists", "Users", "Search accounts", Users],
  ["/admin/lists?kind=campaigns", "Campaigns", "Search campaigns", ClipboardList],
  ["/admin?tab=reports", "Reports", "Moderate content", ShieldCheck],
  ["/admin?tab=logs", "Logs", "Actions and errors", ListChecks],
  ["/admin/options", "Options", "Platform settings", SlidersHorizontal],
];
const tabKeys = ["overview", "checks", "pr", "reports", "logs"] as const;
type TabKey = (typeof tabKeys)[number];

// useSearchParams needs a Suspense boundary.
export default function AdminPage() {
  return <Suspense><Admin /></Suspense>;
}

function Admin() {
  const { data, error, reload } = useLoad(load);
  const [failed, setFailed] = useState("");
  // The URL holds the open tab, so nav links work while already on this page.
  const router = useRouter();
  const q = useSearchParams().get("tab");
  const tab: TabKey = tabKeys.find((k) => k === q) ?? "overview";
  const setTab = (k: TabKey) => router.replace(k === "overview" ? "/admin" : `/admin?tab=${k}`, { scroll: false });
  useEffect(() => { dispatchEvent(new CustomEvent("fusio-counts", { detail: { adminTab: tab } })); }, [tab, data]);
  const [prPending, setPrPending] = useState(0);
  // One source for every queue count: the arrays below feed the tab badges, headings and nav badge alike.
  const checks = data ? (data.instagram?.length ?? 0) + data.agencies.length : 0;
  const reports = data?.reports.length ?? 0;
  useEffect(() => { if (data) dispatchEvent(new CustomEvent("fusio-counts", { detail: { adminQueue: checks + reports + prPending, adminChecks: checks, adminReports: reports } })); }, [data, checks, reports, prPending]);
  // PR queue count for the overview, before its tab is opened.
  useEffect(() => { loadPrRequests().then((items) => setPrPending(items.filter((x) => x.status === "pending").length), () => {}); }, []);
  if (!data) return <div className="page ad-page"><h1>Overview</h1><Pending noTitle error={error} retry={reload} /></div>;
  const act = (path: string, body?: object) => { setFailed(""); api("admin", path, "POST", body).then(reload, (e: Error) => setFailed(e.message)); };
  const viewProof = (agencyId: string) => { setFailed(""); api<{ url: string }>("admin", `/admin/agencies/${agencyId}/proof`).then((r) => window.open(r.url, "_blank", "noopener"), (e: Error) => setFailed(e.message)); };
  return (<div className="page ad-page">
    <div className="page-head"><div><h1>Admin home</h1><p className="muted">Approvals first — queues that block real people, then numbers.</p></div></div>
    {failed && <p role="alert" className="alert al-err">{failed}</p>}
    <div className="card row ad-alerts"><span>Phone alerts for new queues</span><PushToggle side="admin" /></div>
    <Tabs label="Admin sections" value={tab} onChange={setTab} tabs={[{ key: "overview", label: "Summary" }, { key: "checks", label: "Approvals", count: checks }, { key: "pr", label: "PR requests", count: prPending }, { key: "reports", label: "Reports", count: reports }, { key: "logs", label: "Logs" }]} />
    {tab === "overview" && (<>
    {(() => {
      const queues = ([
        ["Verification", data.instagram?.length ?? 0, "Creator Instagram checks waiting", "checks"],
        ["Publish approval", data.agencies.length, "Brands and agencies waiting to publish", "checks"],
        ["PR requests", prPending, "Creators asking for the PR role", "pr"],
        ["Reports", reports, "Open reports to moderate", "reports"],
      ] as const).filter(([, n]) => n > 0);
      return queues.length ? (
        <section aria-label="Queues needing action"><h2>Needs action</h2>
          <div className="ad-grid">{queues.map(([label, n, note, to]) => (
            <article key={label} className="card col"><span className="badge b-neutral">{label}</span><h3>{n} waiting</h3><p className="muted small">{note}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab(to)}>Review queue</button></article>
          ))}</div>
        </section>
      ) : <EmptyState title="All queues clear"><p>Nothing is waiting on verification, publish approval, PR requests or reports.</p></EmptyState>;
    })()}
    <Shortcuts items={shortcuts} />
    {data.counts && Object.values(data.counts).some((n) => n > 0) && (<>
      <h2>Numbers</h2>
      <p className="muted small">One live source: these totals also feed Places below. Zero-value tiles hide.</p>
      <dl className="stats">
        {([["Accounts", data.counts.people, "All sign-ups"], ["New accounts", data.counts.newPeople, "Last 7 days"], ["Creator profiles", data.counts.creators, "Created"], ["Agencies", data.counts.agencies, "Registered"], ["Verified agencies", data.counts.verifiedAgencies, "Can publish"], ["Published campaigns", data.counts.publishedCampaigns, "Published"], ["Applications", data.counts.applications, "Received"], ["Finished work", data.counts.finishedWork, "Approved or paid"]] as const).filter(([, value]) => value > 0).map(([label, value, note]) => <div key={label} className="stat"><dt className="label">{label}</dt><dd className="figure">{value.toLocaleString("en-IN")}</dd><dd className="muted small">{note}</dd></div>)}
      </dl>
    </>)}
    {data.limits && data.counts && (<>
      <h2>Places</h2>
      <div className="ad-grid">
      {([["creator", "Creator", data.counts.creators], ["agency", "Agency", data.counts.agencies]] as const).map(([kind, label, used]) => (
        <form key={`${kind}-${data.limits![kind]}`} className="card col" onSubmit={(e) => { e.preventDefault(); act("/admin/limits", { kind, max: Number(new FormData(e.currentTarget).get("max")) }); }}>
          <p>{label} places taken: {used} (same live total as above){data.limits![kind] === undefined ? ". No limit set." : ` of ${data.limits![kind]} cap${used > data.limits![kind]! ? " — over cap, existing people stay" : ""}`}</p>
          <label className="field">{label} limit<NumberField name="max" min={0} max={1000000} required defaultValue={data.limits![kind]} /></label>
          <button type="submit" className="btn btn-outline">Save {label.toLowerCase()} limit</button>
        </form>
      ))}
      </div>
    </>)}
    </>)}
    {tab === "checks" && (<>
    <h2>Creator verification{data.instagram?.length ? ` (${data.instagram.length})` : ""}</h2>
    <div className="ad-grid">
    {!data.instagram?.length && <EmptyState title="No checks waiting"><p>New creator Instagram checks will appear here.</p></EmptyState>}
    {data.instagram?.map((i) => (
      <article key={i.userId} className="card col">
        <h3>{i.name}</h3>
        <p><a href={`https://www.instagram.com/${i.handle}/`} target="_blank" rel="noreferrer">@{i.handle}</a></p>
        <p>{i.verified ? "Username already verified." : <>Look for <b>{i.code}</b> in the bio.</>}</p>
        <p>Profile says <b>{i.followers.toLocaleString("en-IN")}</b> followers. Compare with Instagram.</p>
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/admin/instagram/${i.userId}`, { handle: i.handle, approve: true, followers: i.followers })}>{i.verified ? "Verify count" : "Verify, count matches"}</button>
          {!i.verified && <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/instagram/${i.userId}`, { handle: i.handle, approve: true })}>Verify username only</button>}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/instagram/${i.userId}`, { handle: i.handle, approve: false })}>{i.verified ? "Decline, count differs" : "Decline"}</button>
        </div>
      </article>
    ))}
    </div>
    <h2>Publish approval — brands and agencies{data.agencies.length ? ` (${data.agencies.length})` : ""}</h2>
    <div className="ad-grid">
    {!data.agencies.length && <EmptyState title="No organisations waiting"><p>Brands and agencies waiting to publish will appear here.</p></EmptyState>}
    {data.agencies.map((a) => (
      <article key={a.id} className="card col">
        <h3>{a.name}</h3>
        <p className="muted small">{a.kind === "brand" ? "Brand" : "Agency"}{a.category ? ` · ${a.category}` : ""} · {a.approvalStatus ?? "pending"} · Plan {a.plan ?? "free"}</p>
        <p className="muted small">PAN last 4: {a.panLast4 ?? "not given"} {a.panSeen ? "(seen)" : "(not seen)"} · Proof: {a.proofUploaded ? "uploaded" : "not uploaded"}</p>
        {a.rejectionReason && <p className="muted small">Last rejection: {a.rejectionReason}</p>}
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/admin/agencies/${a.id}/approve`)}>Approve</button>
          {a.proofUploaded && <button type="button" className="btn btn-outline btn-sm" onClick={() => viewProof(a.id)}>View proof</button>}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/agencies/${a.id}/pan-seen`, { seen: !a.panSeen })}>{a.panSeen ? "Mark PAN not seen" : "Mark PAN seen"}</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/agencies/${a.id}/plan`, { plan: a.plan === "paid" ? "free" : "paid" })}>{a.plan === "paid" ? "Switch to free plan" : "Switch to paid plan"}</button>
        </div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); act(`/admin/agencies/${a.id}/reject`, { reason: String(new FormData(e.currentTarget).get("reason") ?? "") }); }}>
          <label className="field">Reject reason<input className="input" name="reason" required maxLength={500} /></label>
          <button type="submit" className="btn btn-outline btn-sm">Reject</button>
        </form>
      </article>
    ))}
    </div>
    </>)}
    {tab === "pr" && (<>
    <h2>PR role requests</h2>
    <p className="muted small">Approving adds the Creator | PR toggle to that creator's header. Same login, no separate PR account.</p>
    <AdminPrQueue onCount={setPrPending} />
    </>)}
    {tab === "reports" && (<>
    <h2>Reported content{reports ? ` (${reports})` : ""}</h2>
    <div className="ad-grid">
    {!data.reports.length && <EmptyState title="No open reports"><p>Reported content will appear here for moderation.</p></EmptyState>}
    {data.reports.map((r) => (
      <article key={r.id} className="card col">
        <p className="muted small">Reported {r.kind}</p><p>{r.body}</p>
        {r.imageUrl && <img src={r.imageUrl} alt="Reported image" className="ad-shot" loading="lazy" decoding="async" />}
       <p className="muted small">{r.reason}</p>
        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => act(`/admin/reports/${r.id}`, { remove: true })}>Remove {r.kind}</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => act(`/admin/reports/${r.id}`, { remove: false })}>Dismiss</button>
          {r.kind !== "agency profile" && r.kind !== "campaign cover" && <ConfirmDialog trigger="Suspend author" title="Suspend this person?" onConfirm={() => act(`/admin/reports/${r.id}/suspend`)}>The content is removed and they can no longer change anything.</ConfirmDialog>}
        </div>
      </article>
    ))}
    </div>
    <h2>Suspended accounts</h2>
    <div className="ad-grid">
    {!data.suspended.length && <EmptyState title="Nobody is suspended"><p>Suspended accounts will appear here, where you can lift the suspension.</p></EmptyState>}
    {data.suspended.map((u) => <article key={u.id} className="card col"><h3>{u.name}</h3><button type="button" className="btn btn-outline" onClick={() => act(`/admin/users/${u.id}/unsuspend`)}>Lift suspension</button></article>)}
    </div>
    </>)}
    {tab === "logs" && (<>
    <h2>Audit trail — recent activity</h2><p className="muted small">Who did what, and when. Every admin action is recorded here.</p>
    {!data.activity?.length && <EmptyState title="No activity yet"><p>Admin actions will be recorded here.</p></EmptyState>}
    <div className="list">{data.activity?.map((a) => <p key={a.id} className="list-row small">{fmtDateTime(a.createdAt)} - {a.actorName}: {a.action} ({a.entityId.slice(0, 8)})</p>)}</div>
    <h2>Recent server errors</h2>
    {!data.errors.length && <EmptyState title="No errors recorded"><p>Recent server errors will appear here.</p></EmptyState>}
    <div className="list">{data.errors.map((e) => <p key={e.id} className="list-row small">{fmtDateTime(e.createdAt)} - {e.name} on {e.path} (request {e.requestId})</p>)}</div>
    </>)}
  </div>);
}
