"use client";
import Link from "next/link";
import { PrGuard, ShortlistForm } from "../../../../../features/pr-role/ui";

export default function NewShortlist() {
  return (
    <PrGuard>
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>Create a shortlist</h1>
            <p>For an agency on Fusio, or an external agency you reach on WhatsApp.</p>
          </div>
          <Link className="btn btn-outline" href="/pr-mode/shortlists">View all shortlists</Link>
        </div>
        <ShortlistForm />
      </div>
    </PrGuard>
  );
}
