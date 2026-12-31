"use client";
import { AdminPrQueue } from "../../../../../features/pr-role/ui";
import "../../../../../features/admin/admin.css";

export default function AdminPrRequests() {
  return (
    <div className="ad">
      <h1>PR requests</h1>
      <p className="muted">Creators asking for the PR role. Approving adds the Creator | PR toggle to their header — same login.</p>
      <AdminPrQueue />
    </div>
  );
}
