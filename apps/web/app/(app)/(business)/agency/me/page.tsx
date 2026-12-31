"use client";
import Link from "next/link";
import { EmptyState } from "@fusio/ui";
import { useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { ProfileForm } from "../profile-form";
import { ImageField } from "../image-field";
import { ProofField } from "../proof-field";
import { load } from "../../../../../features/business/data";
import "../../../../../features/business/business.css";

export default function BusinessMe() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const { agency, photos } = data;
  if (!agency) return <EmptyState title="No business yet"><Link className="btn btn-primary" href="/agency/new">Set up your business</Link></EmptyState>;
  return (<div className="bz">
    <h1>{agency.name}</h1>
    <p className="muted">{agency.kind === "brand" ? "Brand profile — what creators see before they apply." : agency.kind === "agency" ? "Agency profile — what creators and brands see." : "Business profile — what creators see before they apply."}</p>
    <Link className="btn btn-outline" href="/agency/team">Manage your team</Link>
    {photos && (agency.role === "owner" || agency.role === "admin") && <section className="card col" aria-label={(agency as { kind?: string }).kind === "brand" ? "Business logo" : "Agency logo"}><h2>{(agency as { kind?: string }).kind === "brand" ? "Business logo" : "Agency logo"}</h2><p className="muted small">Creators see this on your campaigns.</p><ImageField path={`/agencies/${agency.agencyId}/logo`} url={agency.logoUrl} name="logo" width={512} height={512} onDone={reload} /></section>}
    {(agency.role === "owner" || agency.role === "admin") && <section className="card col" aria-label={agency.kind === "brand" ? "Brand proof" : "Business proof"}><h2>{agency.kind === "brand" ? "Brand proof" : "Business proof"}</h2>{photos ? <ProofField agencyId={agency.agencyId} uploaded={agency.proofUploaded} onDone={reload} /> : <p className="muted small">Proof upload is not available yet. The team will ask for proof another way.</p>}</section>}
    {(agency.role === "owner" || agency.role === "admin") && <ProfileForm agencyId={agency.agencyId} about={agency.about} website={agency.website} category={agency.category} panLast4={agency.panLast4} approvalStatus={agency.approvalStatus} rejectionReason={agency.rejectionReason} />}
  </div>);
}
