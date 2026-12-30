"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { ShareButton } from "../../../share";
import { ImageField } from "../image-field";
import { load } from "../../../../../features/business/data";
import "../../../../../features/business/business.css";

export default function Campaigns() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, campaigns, photos } = data;
  return (<div className="bz">
    <h1>Your campaigns</h1>
    <Link className="btn btn-primary" href="/agency/new">New campaign</Link>
    {!campaigns.length && <EmptyState title="No campaigns yet" />}
    <div className="bz-grid">{campaigns.map((c) => (
      <article key={c.id} className="bz-card">
        <span className="bz-pill">{c.removed ? "Removed by Fusio" : c.status[0]?.toUpperCase() + c.status.slice(1)}</span>
        <h2>{c.title}</h2>
        <p>{c.filled} of {c.spots} spots filled. {c.waiting} waiting, {c.toReview} to review, {c.toPay} to pay.</p>
        {photos && agency && agency.role !== "viewer" && c.status !== "closed" && <ImageField path={`/campaigns/${c.id}/cover`} url={c.coverUrl} name="cover photo" width={1200} height={675} onDone={reload} />}
        {c.status !== "draft" && <Link className="btn btn-primary" href="/agency/applicants" onClick={() => sessionStorage.setItem("agency-campaign", c.id)}>View applicants</Link>}
        {c.status === "published" && <ShareButton id={c.id} title={c.title} />}
      </article>
    ))}</div>
  </div>);
}
