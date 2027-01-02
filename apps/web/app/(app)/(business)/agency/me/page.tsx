"use client";
import { ButtonLink, EmptyState, PageHeader, UsersRound } from "@fusio/ui";
import { useLoad } from "../../../../../lib/api";
import { ProfileForm } from "../profile-form";
import { ImageField } from "../image-field";
import { ProofField } from "../proof-field";
import { load } from "../../../../../features/business/data";
import { BizPending } from "../../../../../features/business/ui";

export default function BusinessMe() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <BizPending error={error} retry={reload} title="Business profile" stats={false} side={false} />;
  const { agency, photos } = data;
  if (!agency) return <div className="page page-narrow"><PageHeader title="Business profile" /><EmptyState title="No business yet" action={<ButtonLink href="/agency/new">Set up your business</ButtonLink>} /></div>;
  const manage = agency.role === "owner" || agency.role === "admin";
  const brand = agency.kind === "brand";
  const logo = brand ? "Business logo" : "Agency logo";
  const proof = brand ? "Brand proof" : "Business proof";
  return (<div className="page page-narrow biz">
    <PageHeader title={agency.name} sub={brand ? "Brand profile - what creators see before they apply." : agency.kind === "agency" ? "Agency profile - what creators and brands see." : "Business profile - what creators see before they apply."}
      actions={<ButtonLink href="/agency/team" variant="secondary"><UsersRound aria-hidden />Manage your team</ButtonLink>} />
    {photos && manage && <section className="card" aria-label={logo}><h2>{logo}</h2><p className="muted small">Creators see this on your campaigns.</p><ImageField path={`/agencies/${agency.agencyId}/logo`} url={agency.logoUrl} name="logo" width={512} height={512} onDone={reload} /></section>}
    {manage && <section className="card" aria-label={proof}><h2>{proof}</h2>{photos ? <ProofField agencyId={agency.agencyId} uploaded={agency.proofUploaded} onDone={reload} /> : <p className="muted small">Proof upload is not available yet. The team will ask for proof another way.</p>}</section>}
    {manage && <ProfileForm brand={brand} agencyId={agency.agencyId} about={agency.about} website={agency.website} category={agency.category} panLast4={agency.panLast4} approvalStatus={agency.approvalStatus} rejectionReason={agency.rejectionReason} />}
  </div>);
}
