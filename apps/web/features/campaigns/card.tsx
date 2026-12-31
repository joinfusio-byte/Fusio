import { VideoCamera } from "@fusio/ui";
import { PageSkeleton } from "../../app/(app)/page-skeleton";
import Link from "next/link";
import "./campaigns.css";
import type { Campaign } from "../../lib/campaign";
import { Icon } from "../../app/(app)/glyph";
import { SaveButton } from "../../app/(app)/save";

/** Shaped like Home and Discover. */
export function CardSkeletons() {
  return <PageSkeleton />;
}

export function CampaignCard({ c, action = true, heading: Heading = "h2" }: { c: Campaign & { id?: string; stars?: number | null; city?: string; urgent?: boolean; payType?: "paid" | "barter" | "mixed"; barter?: string; coverUrl?: string | null; logoUrl?: string | null; featured?: boolean; spotsLeft?: number }; action?: boolean; heading?: "h1" | "h2" | "h3" }) {
  const kind = c.payType ?? "paid";
  const payLabel = kind === "barter" ? "Barter / product" : kind === "mixed" ? "Paid + barter" : "Paid";
  return (
    <article className="cc">
      {c.coverUrl && <div className="cc-media"><img className="cc-cover" src={c.coverUrl} alt="" loading="lazy" decoding="async" /><span className="cc-badge">{payLabel}</span></div>}
      <div className={`cc-body cc-${c.category.toLowerCase()}`}>
        <div className="cc-top">
          <span className="cc-logo" aria-hidden>{c.logoUrl ? <img src={c.logoUrl} alt="" loading="lazy" decoding="async" /> : c.agency[0]?.toUpperCase()}</span>
          <div>
            <Heading className="cc-title">{c.title}</Heading>
            <p className="cc-line"><b>{c.agency}</b>{c.id && <span className="cc-ok" role="img" aria-label="Verified publisher"><Icon name="done" /></span>}{c.stars != null && <span className="cc-star">★ {c.stars}</span>}<span>{[...new Set([c.area, c.city].filter(Boolean))].join(", ")}</span></p>
          </div>
        </div>
        <div className="cc-pay"><span className="pay">{c.pay}</span><span className={c.urgent ? "cc-deadline urgent" : "cc-deadline"}>Apply by {c.deadline}</span></div>
        {c.barter && <p className="cc-receive">You receive: <b>{c.barter}</b></p>}
        <div className="cc-facts">{!c.coverUrl && <span className="cc-tag">{payLabel}</span>}<span className="cc-tag">{c.category}</span></div>
        <p className="cc-meta">{c.featured && <span>★ Featured</span>}<span><VideoCamera aria-hidden />{c.work}</span><span><Icon name="people" />{c.followers}</span>{c.spotsLeft !== undefined && <span>{c.spotsLeft === 0 ? "No spots left" : `${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`}</span>}</p>
        {action && <div className="cc-actions"><Link className="btn btn-primary" href={`/campaigns/${c.slug}`}>{c.spotsLeft === 0 ? "View details" : "Apply now"}</Link>{c.id && <SaveButton id={c.id} />}</div>}
      </div>
    </article>
  );
}
