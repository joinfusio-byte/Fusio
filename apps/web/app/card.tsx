import Link from "next/link";
import type { Campaign } from "./data";
import { SaveButton } from "./(app)/save";

export function CampaignCard({ c, action = true, heading: Heading = "h2" }: { c: Campaign & { id?: string; rating?: string; payType?: "paid" | "barter" | "mixed"; barter?: string; coverUrl?: string | null; logoUrl?: string | null; featured?: boolean; spotsLeft?: number }; action?: boolean; heading?: "h1" | "h2" | "h3" }) {
  return (
    <article className="card campaign">
      <div className={`cover ${c.cover}`} style={c.coverUrl ? { backgroundImage: `url("${c.coverUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}><span className={`badge ${c.payType === "barter" || c.payType === "mixed" ? "b-barter" : "b-paid"}`}><i />{c.payType === "barter" ? "Barter / product" : c.payType === "mixed" ? "Paid + barter" : "Paid"}</span><span className="badge b-closing">Apply by {c.deadline}</span></div>
      <div className="body">
        <div className="row" style={{ justifyContent: "space-between" }}><span className="pay">{c.pay}</span><span className="row">{c.featured && <span className="badge b-featured">Featured</span>}<span className="tag">{c.category}</span></span></div>
        <Heading style={{ fontSize: 18 }}>{c.title}</Heading>
        {c.barter && <p className="small" style={{ overflowWrap: "anywhere" }}>You receive: {c.barter}</p>}
        <div className="meta-grid"><div style={{ gridColumn: "1 / -1", minWidth: 0 }}><span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.area}, Coimbatore</span></div><div>{c.work}</div><div>{c.followers}</div>{c.spotsLeft !== undefined && <div>{c.spotsLeft === 0 ? "No spots left" : `${c.spotsLeft} ${c.spotsLeft === 1 ? "spot" : "spots"} left`}</div>}</div>
        <div className="agency-line">{c.logoUrl ? <img src={c.logoUrl} alt="" width={28} height={28} style={{ borderRadius: "50%", objectFit: "cover" }} /> : <span className="tag" aria-hidden>{c.agency.slice(0, 1).toUpperCase()}</span>}<b>{c.agency}</b>{c.rating && <span className="muted">· {c.rating}</span>}</div>
        {action && <Link className="btn btn-primary" href={`/campaigns/${c.slug}`}>View and apply</Link>}
        {action && c.id && <SaveButton id={c.id} />}
      </div>
    </article>
  );
}
