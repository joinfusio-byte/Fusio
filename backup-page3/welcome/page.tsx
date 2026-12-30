"use client";
import Link from "next/link";
import { useEffect } from "react";
import { api, useLoad, type Me } from "../../../lib/api";
import { Pending } from "../load";
import { readRole } from "../../../lib/role";

const load = () => api<Me & { agencies: unknown[] }>("creator", "/me");

/** Where sign-in lands. New people choose a side, and people already set up are sent on. */
export default function Welcome() {
  const { data, error, reload } = useLoad(load);
  // The side picked before sign-in decides first. People already set up skip the question.
  const role = data ? readRole() : "";
  // An account has one role, so an existing one wins. Older accounts with both keep their pick.
  const to = !data ? ""
    : data.agencies.length && !(role === "creator" && data.creatorProfile) ? "/agency"
    : data.creatorProfile ? "/home"
    : role === "brand" ? "/agency/new?as=brand" : role === "agency" ? "/agency/new"
    : role === "creator" ? "/onboarding"
    : "";
  useEffect(() => { if (to) location.replace(to); }, [to]);
  if (!data || to) return <Pending error={error} retry={reload} />;
  return (<>
    <h1>How will you use Fusio?</h1>
    <div className="grid g2">
      <section className="card col">
        <h2>I am a creator</h2>
        <p className="muted">Set up your profile and apply to campaigns.</p>
        <Link className="btn btn-primary" href="/onboarding">Continue as creator</Link>
      </section>
      <section className="card col">
        <h2>I am an agency</h2>
        <p className="muted">Register your agency and publish campaigns once it is verified.</p>
        <Link className="btn btn-primary" href="/agency/new">Continue as agency</Link>
      </section>
    </div>
    <p className="muted small">Invited to an agency team? Open your invite link again.</p>
  </>);
}
