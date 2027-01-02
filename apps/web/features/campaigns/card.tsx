import Link from "next/link";
import { Badge, DummyBadge, CheckCircle, Clock, Users, VideoCamera } from "@fusio/ui";
import type { Campaign } from "../../lib/campaign";
import { isDummy } from "../../lib/dummy";
import { SaveButton } from "../../app/(app)/save";
import { PageSkeleton } from "../../app/(app)/page-skeleton";
import "./campaigns.css";

/** Shaped like Home and Discover. */
export function CardSkeletons() {
  return <PageSkeleton />;
}

type CardCampaign = Campaign & { id?: string; stars?: number | null; city?: string; urgent?: boolean; payType?: "paid" | "barter" | "mixed"; barter?: string; coverUrl?: string | null; logoUrl?: string | null; featured?: boolean; spotsLeft?: number };

/** The campaign card. Pay first, then what, who, where and when. Docs/03 section 6. */
export function CampaignCard({ c, action = true, compact = false, heading: Heading = "h2" }: { c: CardCampaign; action?: boolean; compact?: boolean; heading?: "h1" | "h2" | "h3" }) {
  const kind = c.payType ?? "paid";
  const payTone = kind === "barter" ? "barter" : "paid";
  const payLabel = kind === "barter" ? "Barter" : kind === "mixed" ? "Paid + barter" : "Paid";
  const place = [...new Set([c.area, c.city].filter(Boolean))].join(", ");
  const full = c.spotsLeft === 0;
  // Visitor home: business, city, pay, title, work and last date only.
  if (compact) return (
    <article className="camp">
      <div className="camp-top">
        <p className="camp-who"><span className="camp-name"><b title={c.agency}>{c.agency}</b></span>{c.city && <span className="camp-place">{c.city}</span>}</p>
        {isDummy(c.id) && <DummyBadge />}
      </div>
      <div className="camp-pay"><span className="money">{c.pay}</span>{kind === "mixed" && <Badge tone={payTone}>{payLabel}</Badge>}</div>
      <Heading className="camp-title"><Link href={`/campaigns/${c.slug}`} className="camp-link">{c.title}</Link></Heading>
      {c.barter && <p className="camp-receive">You receive {c.barter}</p>}
      <p className="camp-receive">{c.work}</p>
      <div className="camp-foot"><span className={c.urgent ? "camp-due urgent" : "camp-due"}><Clock aria-hidden />Apply by {c.deadline}</span></div>
    </article>
  );
  return (
    <article className="camp">
      {c.coverUrl && <img className="camp-cover" src={c.coverUrl} alt="" loading="lazy" decoding="async" />}
      <div className="camp-top">
        <span className="camp-logo" aria-hidden>{c.logoUrl ? <img src={c.logoUrl} alt="" loading="lazy" decoding="async" /> : c.agency[0]?.toUpperCase()}</span>
        <p className="camp-who"><span className="camp-name"><b title={c.agency}>{c.agency}</b>{c.id && <CheckCircle weight="fill" className="camp-ok" role="img" aria-label="Verified publisher" />}</span>{place && <span className="camp-place" title={place}>{place}</span>}</p>
        {isDummy(c.id) && <DummyBadge />}
      </div>
      <div className="camp-pay">
        <span className="money">{c.pay}</span>
        <Badge tone={payTone}>{payLabel}</Badge>
      </div>
      <Heading className="camp-title">
        {action ? <Link href={`/campaigns/${c.slug}`} className="camp-link">{c.title}</Link> : c.title}
      </Heading>
      {c.barter && <p className="camp-receive">You receive {c.barter}</p>}
      <ul className="camp-facts" aria-label="Details">
        <li>{c.category}</li>
        <li><VideoCamera aria-hidden />{c.work}</li>
        <li><Users aria-hidden />{c.followers}</li>
      </ul>
      <div className="camp-foot">
        <span className={c.urgent ? "camp-due urgent" : "camp-due"}><Clock aria-hidden />Apply by {c.deadline}</span>
        {c.spotsLeft !== undefined && <span className="camp-spots">{full ? "No spots left" : `${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`}</span>}
        {action && c.id && <SaveButton id={c.id} />}
      </div>
    </article>
  );
}
