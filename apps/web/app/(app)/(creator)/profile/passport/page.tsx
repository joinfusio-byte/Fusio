"use client";
import Link from "next/link";
import { PageHeader } from "@fusio/ui";
import { api, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { Figures, PassportSource, Stamps, type Stamp, type Summary } from "../../../passport-view";

const load = () => api<{ summary: Summary; stamps: Stamp[] }>("creator", "/me/passport");

export default function Passport() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return (
    <div className="page">
      <PageHeader title="Work Passport"><Link className="link" href="/profile">Back to profile</Link></PageHeader>
      <PassportSource />
      <Figures summary={data.summary} />
      <p className="muted small">A brand's rating shows here after you have reviewed them.</p>
      <Stamps stamps={data.stamps} />
      {!data.stamps.length && <Link className="btn btn-primary" href="/discover">Find campaigns</Link>}
    </div>
  );
}
