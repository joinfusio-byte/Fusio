"use client";
import { ButtonLink, PageHeader } from "@fusio/ui";
import { PrGuard, ShortlistForm } from "../../../../../features/pr-role/ui";

export default function NewShortlist() {
  return (
    <PrGuard>
      <div className="page page-narrow">
        <PageHeader title="Create a shortlist" sub="For an agency on Fusio, or an external agency you reach on WhatsApp."
          actions={<ButtonLink href="/pr-mode/shortlists" variant="secondary" size="sm">All shortlists</ButtonLink>} />
        <ShortlistForm />
      </div>
    </PrGuard>
  );
}
