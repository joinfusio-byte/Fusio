"use client";
import { DummyBadge, EmptyState, ShieldCheck } from "@fusio/ui";
import Link from "next/link";
import { use, useCallback, useRef } from "react";
import { api, apiAll, toCard, useLoad, type ApiCampaign, type Application, type Me } from "../../../../../lib/api";
import { isDummy } from "../../../../../lib/dummy";
import { Pending } from "../../../load";
import { SaveButton } from "../../../save";
import { ShareButton } from "../../../share";
import { ApplySheet, type ApplyHandle } from "./apply";
import { ReportButton } from "./report-agency";
import { Badge, Tick, Verified, date, initials, places, spotsText, summary } from "./parts";
import "./campaign.css";

const shield = <ShieldCheck size={24} aria-hidden />;

/** Built only from what the business itself marked. The API sends nothing until there are enough results. */
function record(p: ApiCampaign["payments"]) {
  if (!p) return null;
  const paid = p.onTime + p.late;
  if (!paid && !p.overdue) return null;
  return {
    clean: paid > 0 && !p.late && !p.overdue,
    text: `${paid > 0 ? `${p.onTime} of ${paid} ${paid === 1 ? "payment" : "payments"} with a promised date ${p.onTime === 1 ? "was" : "were"} marked on time. ` : ""}${p.overdue > 0 ? `${p.overdue} ${p.overdue === 1 ? "payment is" : "payments are"} past the promised date and not marked as paid.` : ""}`.trim(),
  };
}

export default function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const sheet = useRef<ApplyHandle>(null);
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
    // Only used to prefill and to show the fit. Applying works without it.
    const me = mine && found ? await api<Me & { agencies?: unknown[] }>("creator", "/me").catch(() => undefined) : undefined;
    return { found, totals, me, signedOut: !mine, application: mine?.items.find((a) => a.campaignId === found?.id && !["Withdrawn", "Closed", "Cancelled"].includes(a.status)) };
  }, [slug]);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { found, totals, me, signedOut, application } = data;
  if (!found) return <div className="page page-narrow">
    <EmptyState title="This campaign is not open" action={<Link className="btn btn-primary" href="/home">Browse campaigns</Link>}>Applications for this campaign have closed, or it has not been published yet.</EmptyState>
  </div>;

  const c = summary(found);
  const { card, barterOnly, barter, payDays, spotsLeft, spots } = c;
  const full = spotsLeft === 0;
  const payments = record(totals?.payments);
  const paidCount = totals?.agencyPaid ?? 0;
  const profile = me?.creatorProfile;
  // A business login has no creator profile, so it gets no way into the apply sheet.
  const business = !!me && !profile && !!me.agencies?.length;
  const businessNote = <><p className="cd-meta">You are signed in with a business account. Only creator accounts can apply.</p><Link className="btn btn-secondary btn-lg btn-block" href="/agency">Open business home</Link></>;
  const fitsCount = !!profile && profile.followers >= (found.minFollowers ?? 0) && (!found.maxFollowers || profile.followers <= found.maxFollowers);
  const sameNiche = !!profile && profile.niche === found.category;
  const sameArea = !!profile && profile.area.trim().toLowerCase() === found.area.trim().toLowerCase();
  const followerRange = found.minFollowers || found.maxFollowers ? card.followers.replace(/\+ followers$/, " or more").replace(/ followers$/, "") : "Any follower count";
  const payWhen = payDays != null ? `within ${payDays} days of approval` : null;
  const next = `/login?next=/campaigns/${slug}`;
  const openSheet = () => sheet.current?.open(signedOut ? "guest" : application ? "applied" : "form");
  const logo = <span className="avatar lg" aria-hidden>{totals?.logoUrl || found.logoUrl ? <img src={(totals?.logoUrl ?? found.logoUrl)!} alt="" width={48} height={48} /> : initials(found.agencyName)}</span>;
  const share = <ShareButton id={found.id} title={found.title} icon />;
  const save = <SaveButton id={found.id} />;
  const applyByShort = date(found.deadline);

  return <div className="page cd">
    <div className="col cd-main">
      <div className="cd-top">
        <Link className="cd-back" href="/discover">Back to Discover</Link>
        <div className="cd-actions">{share}{save}</div>
      </div>
      <h1>{found.title}</h1>
      {isDummy(found.id) && <p><DummyBadge /></p>}
      <div className="cd-biz">
        {logo}
        <div>
          <p className="cd-bizname">{found.agencyName} <Verified label="Verified" /></p>
          <p className="cd-meta">{places(found.area, card.city).join(", ")}{found.agencyReviews ? <> &middot; <b>&#9733; {found.agencyRating}</b> ({found.agencyReviews} creator {found.agencyReviews === 1 ? "review" : "reviews"})</> : null}</p>
        </div>
      </div>

      <div className={`cd-cover${found.coverUrl ? " photo" : ""}`} style={found.coverUrl ? { backgroundImage: `url("${found.coverUrl}")` } : undefined}>
        <div className="cd-badges">
          <Badge kind={found.payType} />
          {found.featured && <span className="badge b-warn">Featured</span>}
          <span className="badge">{[card.category === "Other" ? "" : card.category, card.city].filter(Boolean).join(" · ") || "Campaign"}</span>
        </div>
        {!found.coverUrl && <p className="cd-caption">{found.agencyName} &middot; {found.area}</p>}
      </div>

      <dl className="card kv cd-facts">
        <div><dt>{barterOnly ? "You receive" : "Pay"}</dt>
          <dd className={barterOnly ? "words" : c.range ? "range" : undefined}>{barterOnly ? barter : c.pay}</dd>
          <dd className="sub">{barterOnly ? "No cash payment" : payDays != null ? `Paid directly, within ${payDays} days` : "Timing: agree it before you start"}{found.payType === "mixed" && barter ? ` · plus ${barter}` : ""}</dd></div>
        <div><dt>Deliverables</dt><dd>{card.work}</dd></div>
        <div><dt>Apply by</dt><dd>{applyByShort}</dd>{found.visitOn && <dd className="sub">Visit {date(found.visitOn)}</dd>}</div>
        <div><dt>Spots</dt><dd>{spots}</dd><dd className="sub">{full ? "All spots filled" : "Applications open"}</dd></div>
      </dl>

      <div className="alert al-ok">
        {shield}
        <p><b>Verified business</b>{payments && <> &middot; {payments.clean ? <><b>payments marked on time</b> ({totals!.payments!.onTime} of {totals!.payments!.onTime} with a promised date)</> : payments.text.replace(/\.$/, "")}</>} &middot; {barterOnly ? "barter is given by the business, no cash is paid" : payWhen ? `paid directly by the business ${payWhen}` : "paid directly by the business, agree the timing before you start"}.</p>
      </div>
      {profile && <p className={`alert ${fitsCount ? "al-ok" : "al-warn"}`}>
        {fitsCount ? <><Tick /><span><b>You fit this campaign.</b> {[`${profile.followers.toLocaleString("en-IN")} followers`, sameNiche && `${profile.niche} niche`, sameArea && `your area is ${found.area}`].filter(Boolean).join(", ")}.</span></>
          : <span><b>Outside the follower range.</b> You have {profile.followers.toLocaleString("en-IN")} followers. This campaign asks for {followerRange}.</span>}
      </p>}

      {found.description && <section className="card col"><h2>About this campaign</h2><p className="cd-prose">{found.description}</p></section>}

      <section className="card col">
        <h2>What you will do</h2>
        <ul className="cd-ticks">
          {found.visitOn && <li><Tick badge /><span>Visit on <b>{date(found.visitOn)}</b>.</span></li>}
          <li><Tick badge /><span>Deliver: <b>{card.work}</b>.</span></li>
          {found.submitBy && <li><Tick badge /><span>Submit content by <b>{date(found.submitBy)}</b>.</span></li>}
          {found.postBy && <li><Tick badge /><span>Post by <b>{date(found.postBy)}</b>.</span></li>}
        </ul>
      </section>

      <section className="card col">
        <h2>Requirements</h2>
        <dl className="kv">
          <div><dt>Followers</dt><dd>{followerRange}{card.category !== "Other" && <small>{card.category} campaign</small>}</dd></div>
          <div><dt>Area</dt><dd>{places(card.city, found.area).join(" - ")}</dd></div>
          {found.visitOn && <div><dt>Visit</dt><dd>{date(found.visitOn)}</dd></div>}
          {found.submitBy && <div><dt>Submit by</dt><dd>{date(found.submitBy)}</dd></div>}
          {found.postBy && <div><dt>Post by</dt><dd>{date(found.postBy)}</dd></div>}
          <div><dt>Deliverables</dt><dd>{card.work}</dd></div>
          <div><dt>Spots</dt><dd>{found.spots} {found.spots === 1 ? "creator" : "creators"} will be selected<small>{spotsText(spotsLeft) || "Applications open"}</small></dd></div>
        </dl>
      </section>

      <section className="card col">
        <h2>Terms &amp; payment</h2>
        <div className="cd-payline">
          <p className="big">{barterOnly ? `You receive: ${barter}` : payWhen ? `Payment ${payWhen}, paid directly by the business.` : "Payment timing is not stated. Agree it before you start."}</p>
          <p>{barterOnly ? "No cash payment for this campaign." : "Fusio charges no platform fee today and does not hold or move money."}</p>
        </div>
        <ul className="cd-ticks">
          {found.usageRights && <li><Tick badge /><span>Usage rights: {found.usageRights}</span></li>}
          <li><Tick badge /><span>Your phone and WhatsApp are shared with {found.agencyName} only if you are selected.</span></li>
        </ul>
      </section>

      <section className="card col">
        <h2>About the business</h2>
        <div className="cd-biz">{logo}<div><p className="cd-bizname">{found.agencyName} <Verified label="Verified business" /></p></div></div>
        {totals?.agencyAbout && <p className="cd-prose">{totals.agencyAbout}</p>}
        {(paidCount > 0 || payments) && <p className="cd-record">{shield}<span>{paidCount > 0 && <><b>{paidCount} {paidCount === 1 ? "collaboration" : "collaborations"} marked as paid</b> by this business on Fusio. </>}{payments?.text}</span></p>}
        {totals?.agencyWebsite && <a className="link" href={totals.agencyWebsite} target="_blank" rel="noreferrer">Visit website</a>}
      </section>

      {!signedOut && <section className="card col">
        <h2>Campaign community</h2>
        <div className="cd-community">
          <p>Ask questions and see updates from {found.agencyName} and other creators on this campaign.</p>
          <Link className="btn btn-secondary btn-lg btn-block" href={`/communities/${slug}`}>Open community</Link>
        </div>
      </section>}

      {!signedOut && <div className="cd-report">
        {found.coverUrl && <ReportButton path={`/campaigns/${found.id}/cover/report`} label="Report cover" />}
        {(totals?.agencyAbout || totals?.agencyWebsite || totals?.logoUrl) && <ReportButton path={`/agencies/${totals.agencyId}/report`} label="Report business" />}
      </div>}
    </div>

    <aside className="card col cd-card" aria-label="Campaign summary and apply">
      <div className="cd-cardtop"><span className="cd-label">{barterOnly ? "You receive" : "Pay"}</span><Badge kind={found.payType} /></div>
      <p className={`cd-price${barterOnly ? " words" : ""}`}>{barterOnly ? barter : c.pay}</p>
      <p className="cd-meta">{barterOnly ? `From ${found.agencyName}. No cash payment.` : `Paid directly by ${found.agencyName}${payWhen ? `, ${payWhen}` : ""}`}{found.payType === "mixed" && barter ? ` · plus ${barter}` : ""}</p>
      <dl className="kv">
        <div><dt>Apply by</dt><dd className="urgent">{applyByShort}</dd></div>
        <div><dt>Spots</dt><dd>{spotsText(spotsLeft) || spots}</dd></div>
        <div><dt>Deliverables</dt><dd>{card.work}</dd></div>
        {found.visitOn && <div><dt>Visit</dt><dd>{date(found.visitOn)} &middot; {found.area}</dd></div>}
      </dl>
      <ul className="cd-cardtrust">
        <li><Tick badge />Verified business</li>
        {payments?.clean && <li><Tick badge />Payments marked on time</li>}
        {!barterOnly && <li><Tick badge />{payDays != null ? `Paid within ${payDays} days of approval` : "Agree payment timing before you start"}</li>}
      </ul>
      {signedOut ? <><Link className="btn btn-primary btn-lg btn-block" href={next}>Log in to apply</Link><Link className="btn btn-secondary btn-lg btn-block" href="/signup">Create account</Link></>
        : application ? <><p className="cd-applied"><b>You applied</b> <span className="badge b-applied">Status: {application.status}</span></p>{application.status === "Applied" && <p className="cd-meta">You will be notified if you are shortlisted.</p>}<Link className="btn btn-primary btn-lg btn-block" href="/my-campaigns">Track in My campaigns</Link></>
        : business ? businessNote
        : <button type="button" className="btn btn-primary btn-lg btn-block" disabled={full} onClick={openSheet}>{full ? "All spots filled" : "Apply now"}</button>}
      <div className="cd-cardactions">{save}{share}</div>
      {!signedOut && !application && me && !business && <p className="cd-as">Applying as <b>{me.name}</b>{profile && ` · ${profile.followers.toLocaleString("en-IN")} followers · ${profile.area}`}</p>}
    </aside>

    <div className="sticky-bar cd-bar">
      {application ? <>
        <div role="status" className="full"><p className="cd-barpay">You applied <span className="badge b-applied">Status: {application.status}</span></p>
          <p className="cd-barsub">{totals?.applicants ? `${totals.applicants} ${totals.applicants === 1 ? "application" : "applications"} so far` : ""}{totals?.applicants && spotsLeft !== undefined ? " · " : ""}{spotsText(spotsLeft)}</p></div>
        <Link className="btn btn-primary btn-lg btn-block" href="/my-campaigns">Track in My campaigns</Link>
      </> : business ? <div className="full col tight">{businessNote}</div> : <>
        <div><p className="cd-barpay">{barterOnly ? "Barter" : c.pay}</p><p className="cd-barsub"><b>{spotsText(spotsLeft) || `${spots} spots`}</b> &middot; apply by {applyByShort}</p></div>
        <button type="button" className="btn btn-primary btn-lg btn-block" disabled={full && !signedOut} onClick={openSheet}>{signedOut ? "Log in to apply" : full ? "All spots filled" : "Apply now"}</button>
      </>}
    </div>

    <ApplySheet ref={sheet} campaign={found} me={me} next={next} status={application?.status} onSent={reload} />
  </div>;
}
