import Link from "next/link";
import type { Campaign } from "./data";
import { SaveButton } from "./(app)/save";

export function CampaignCard({ c, action = true }: { c: Campaign & { id?: string; rating?: string }; action?: boolean }) {
  return (
    <article className="card campaign">
      <div className={`cover ${c.cover}`}><span className="badge b-paid"><i />Paid</span><span className="badge b-closing">Apply by {c.deadline}</span></div>
      <div className="body">
        <div className="row" style={{ justifyContent: "space-between" }}><span className="pay">{c.pay}</span><span className="tag">{c.category}</span></div>
        <h3 style={{ fontSize: 18 }}>{c.title}</h3>
        <div className="meta-grid"><div>Coimbatore · {c.area}</div><div>{c.work}</div><div>{c.followers}</div><div>Apply by {c.deadline}</div></div>
        <div className="agency-line"><b>{c.agency}</b>{c.rating && <span className="muted">· {c.rating}</span>}</div>
        {action && <Link className="btn btn-primary" href={`/campaigns/${c.slug}`}>View and apply</Link>}
        {action && c.id && <SaveButton id={c.id} />}
      </div>
    </article>
  );
}
