"use client";
import Link from "next/link";
import { EmptyState, PageHeader } from "@fusio/ui";

/** Says the profile is needed before a tool can be used. */
export const NeedsProfile = ({ title }: { title: string }) => (
  <div className="page page-narrow">
    <PageHeader title={title} />
    <EmptyState title="Set up your creator profile first" action={<Link className="btn btn-primary" href="/profile">Set up your profile</Link>} />
  </div>
);
