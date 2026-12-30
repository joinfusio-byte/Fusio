import { PageSkeleton } from "./(app)/page-skeleton";
import Link from "next/link";
import type { Campaign } from "./data";
import { Icon } from "./(app)/glyph";
import { SaveButton } from "./(app)/save";

/** Shaped like Home and Discover. */
export function CardSkeletons() {
  return <PageSkeleton />;
}

const Line = ({ d }: { d: string }) => <svg className="cc-ico" viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>;
const CLOCK = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2";
const VIDEO = "M3 6h18v12H3zM10 9l5 3-5 3z";

export function CampaignCard({ c, action = true, heading: Heading = "h2" }: { c: Campaign & { id?: string; stars?: number | null; city?: string; urgent?: boolean; payType?: "paid" | "barter" | "mixed"; barter?: string; coverUrl?: string | null; logoUrl?: string | null; featured?: boolean; spotsLeft?: number }; action?: boolean; heading?: "h1" | "h2" | "h3" }) {
  const kind = c.payType ?? "paid";
  return (
    <article className="cc">
      {c.coverUrl && <div className="cc-cover" style={{ backgroundImage: `url("${c.coverUrl}")` }} />}
      <div className={`cc-body cc-${c.category.toLowerCase()}`}>
        <div className="cc-top">
          <span className="cc-logo" aria-hidden>{c.logoUrl ? <img src={c.logoUrl} alt="" /> : c.agency[0]?.toUpperCase()}</span>
          <div>
            <Heading className="cc-title">{c.title}</Heading>
            <p className="cc-line"><b>{c.agency}</b>{c.id && <span className="cc-ok" role="img" aria-label="Verified publisher"><Icon name="done" /></span>}{c.stars != null && <span className="cc-star">★ {c.stars}</span>}<span>{c.area}, {c.city ?? "Coimbatore"}</span></p>
          </div>
        </div>
        <div className="cc-pay"><span className="pay">{c.pay}</span></div>
        {c.barter && <p className="cc-receive">You receive: <b>{c.barter}</b></p>}
        <div className="cc-facts"><span className="cc-tag">{kind === "barter" ? "Barter / product" : kind === "mixed" ? "Paid + barter" : "Paid"}</span><span className={c.urgent ? "cc-tag urgent" : "cc-tag"}><Line d={CLOCK} />Apply by {c.deadline}</span><span className="cc-tag">{c.category}</span>{c.featured && <span className="cc-tag cc-featured">★ Featured</span>}<span><Line d={VIDEO} />{c.work}</span><span><Icon name="people" />{c.followers}</span>{c.spotsLeft !== undefined && <span><Line d={CLOCK} />{c.spotsLeft === 0 ? "No spots left" : `${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`}</span>}</div>
        {action && <div className="cc-actions"><Link className="btn btn-primary" href={`/campaigns/${c.slug}`}>{c.spotsLeft === 0 ? "View details" : "View details and apply"}</Link>{c.id && <SaveButton id={c.id} />}</div>}
      </div>
    </article>
  );
}
