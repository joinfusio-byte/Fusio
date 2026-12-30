import { PageSkeleton } from "./(app)/page-skeleton";
import Link from "next/link";
import type { Campaign } from "./data";
import { Icon } from "./(app)/glyph";
import { SaveButton } from "./(app)/save";

const icons: Record<string, string> = {
  Food: "M4 11h16a8 8 0 0 1-16 0zM2 21h20M9 7V4M13 7V4",
  Beauty: "M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4zM19 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1z",
  Fashion: "M8 3 3 6l1 6 3-1v10h10V11l3 1 1-6-5-3a4 4 0 0 1-8 0z",
  Fitness: "M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11",
  Travel: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",
  Other: "M4 4h16v16H4zM8 12h8M12 8v8",
};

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
      <div className={`cc-cover cc-${c.category.toLowerCase()}`} data-initial={c.coverUrl ? undefined : c.agency[0]?.toUpperCase()} style={c.coverUrl ? { backgroundImage: `url("${c.coverUrl}")` } : undefined}>
        <span className={`cc-comp cc-${kind}`}>{kind === "barter" ? "Barter / product" : kind === "mixed" ? "Paid + barter" : "Paid"}</span>
        <span className={`cc-by${c.urgent ? " urgent" : ""}`}><Line d={CLOCK} />Apply by {c.deadline}</span>
        {!c.coverUrl && <span className="cc-icon" aria-hidden><svg viewBox="0 0 24 24"><path d={icons[c.category] ?? icons.Other} /></svg></span>}
      </div>
      <div className="cc-body">
        <p className="cc-line">{c.logoUrl && <img src={c.logoUrl} alt="" width={24} height={24} />}<b>{c.agency}</b>{c.id && <span className="cc-ok" role="img" aria-label="Verified publisher"><Icon name="done" /></span>}{c.stars != null && <span className="cc-star">★ {c.stars}</span>}<span>{c.area}, {c.city ?? "Coimbatore"}</span></p>
        <Heading className="cc-title">{c.title}</Heading>
        <div className="cc-pay"><span className="pay">{c.pay}</span></div>
        {c.barter && <p className="cc-receive">You receive: <b>{c.barter}</b></p>}
        <div className="cc-facts"><span className="cc-tag">{c.category}</span>{c.featured && <span className="cc-tag cc-featured">★ Featured</span>}<span><Line d={VIDEO} />{c.work}</span><span><Icon name="people" />{c.followers}</span>{c.spotsLeft !== undefined && <span><Line d={CLOCK} />{c.spotsLeft === 0 ? "No spots left" : `${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`}</span>}</div>
        {action && <div className="cc-actions"><Link className="btn btn-primary" href={`/campaigns/${c.slug}`}>{c.spotsLeft === 0 ? "View details" : "View details and apply"}</Link>{c.id && <SaveButton id={c.id} />}</div>}
      </div>
    </article>
  );
}
