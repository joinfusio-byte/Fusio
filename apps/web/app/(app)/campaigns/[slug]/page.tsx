"use client";
import Link from "next/link";
import { use, useCallback } from "react";
import { EmptyState, StickyBar } from "@fusio/ui";
import { CampaignCard } from "../../../card";
import { api, toCard, useLoad, type ApiCampaign, type Application, apiAll } from "../../../../lib/api";
import { Pending } from "../../load";
import { ShareButton } from "../../share";
import { Apply } from "./apply";
import { ReportButton } from "./report-agency";

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function PaymentRecord({ onTime, late, overdue }: { onTime: number; late: number; overdue: number }) {
  const paid = onTime + late;
  if (!paid && !overdue) return null;
  return <p className="muted">{paid > 0 && `${onTime} of ${paid} ${paid === 1 ? "payment" : "payments"} with a promised date ${onTime === 1 ? "was" : "were"} marked on time. `}{overdue > 0 && `${overdue} ${overdue === 1 ? "payment is" : "payments are"} past the promised date and not marked as paid.`}</p>;
}

export default function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const load = useCallback(async () => {
    // A visitor from a shared link may not be signed in. They still see the campaign.
    const applied = apiAll<Application>("creator", "/me/applications").catch((e: Error & { code?: string }) => {
      if (e.code === "UNAUTHENTICATED") return null;
      throw e;
    });
    const [list, mine] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), applied]);
    const found = list.items.find((x) => toCard(x).slug === slug);
    // The single campaign also carries the totals. The page still works if this fails.
    const totals = found ? await api<ApiCampaign>("creator", `/campaigns/${found.id}`).catch(() => undefined) : undefined;
    return { found, totals, signedOut: !mine, application: mine?.items.find((a) => a.campaignId === found?.id && !["Withdrawn", "Closed", "Cancelled"].includes(a.status)) };
  }, [slug]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { found, totals, signedOut, application } = data;
  if (!found) return <EmptyState title="This campaign is not open"><Link className="btn btn-primary" href="/home">Browse campaigns</Link></EmptyState>;
  return <div className="grid g2" style={{ alignItems: "start" }}>
    <div className="col"><CampaignCard c={toCard(found)} action={false} heading="h1" /><ShareButton id={found.id} title={found.title} />{found.coverUrl && !signedOut && <ReportButton path={`/campaigns/${found.id}/cover/report`} label="Report cover photo" />}{totals && (totals.applicants ?? 0) > 0 && <p className="muted">{totals.applicants} {totals.applicants === 1 ? "application" : "applications"} so far. {(totals.agencyPaid ?? 0) > 0 && <>This business has marked {totals.agencyPaid} {totals.agencyPaid === 1 ? "collaboration" : "collaborations"} as paid.</>}</p>}{totals?.payments && <PaymentRecord {...totals.payments} />}{(found.city || found.visitOn || found.postBy) && <section className="card col"><h2>Where and when</h2>{found.city && <p>City: {found.city}</p>}{found.visitOn && <p>Visit date: {day(found.visitOn)}</p>}{found.postBy && <p>Post by: {day(found.postBy)}</p>}</section>}<section className="card col"><h2>Requirements and terms</h2><p>Deliverables: {toCard(found).work}</p><p>Followers: {toCard(found).followers}</p><p>Slots: {found.spots}</p>{found.payType !== "barter" && <p>Payment: {found.payWithinDays != null ? `within ${found.payWithinDays} days of approval, paid directly by the business` : "timing not stated. Agree it before you start"}</p>}{found.usageRights && <p style={{ overflowWrap: "anywhere" }}>Usage rights: {found.usageRights}</p>}</section>{found.description && <section className="card col"><h2>About this campaign</h2><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{found.description}</p></section>}{(totals?.agencyAbout || totals?.agencyWebsite || totals?.logoUrl) && <section className="card col"><h2>About {totals.agencyName}</h2>{totals.agencyAbout && <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{totals.agencyAbout}</p>}{totals.agencyWebsite && <p style={{ overflowWrap: "anywhere" }}><a href={totals.agencyWebsite} target="_blank" rel="noreferrer">{totals.agencyWebsite}</a></p>}{!signedOut && <ReportButton path={`/agencies/${totals.agencyId}/report`} label="Report agency profile" />}</section>}{!signedOut && <Link className="btn btn-soft" href={`/communities/${slug}`}>Campaign community</Link>}</div>
    {signedOut ? <div id="apply" className="card col"><h2>Want to apply?</h2><p>Sign in to send your application.</p><Link className="btn btn-primary" href={`/login?next=/campaigns/${slug}`}>Sign in to apply</Link><Link className="btn btn-soft" href="/signup">Create account</Link></div> : application ? <div className="card col"><p role="status"><b>You applied.</b> Status: {application.status}</p><Link className="btn btn-primary" href="/my-campaigns">Track in My Campaigns</Link></div> : <Apply campaignId={found.id} onSent={reload} rights={found.usageRights} payDays={found.payWithinDays} barterOnly={found.payType === "barter"} />}
    {!application && <StickyBar targetId="apply" note={toCard(found).pay} label={signedOut ? "Sign in and apply" : "Apply now"} href={signedOut ? `/login?next=/campaigns/${slug}` : undefined} />}
  </div>;
}
