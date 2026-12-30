"use client";
import Link from "next/link";
import { api, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { Figures, PassportSource, Stamps, type Stamp, type Summary } from "../../../passport-view";

const load = () => api<{ summary: Summary; stamps: Stamp[] }>("creator", "/me/passport");

export default function Passport() {
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  return (
    <div className="tl">
      <Link className="tl-back" href="/profile">Back to profile</Link>
      <header className="tl-hero"><h1>Work <b>Passport</b></h1><PassportSource /></header>
      <Figures summary={data.summary} />
      <p className="tl-muted">A brand's rating shows here after you have reviewed them.</p>
      <Stamps stamps={data.stamps} />
      {!data.stamps.length && <Link className="btn btn-primary" href="/discover">Find campaigns</Link>}
    </div>
  );
}
