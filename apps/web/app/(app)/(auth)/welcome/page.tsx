"use client";
import Link from "next/link";
import { useEffect } from "react";
import { AuthShell, Icon } from "../../../../features/auth/shell";
import { api, useLoad, type Me } from "../../../../lib/api";
import { Pending } from "../../load";
import { readRole } from "../../../../lib/role";

const cards = [
  ["creator", "Creator", "Set up your profile and apply to campaigns.", "/onboarding", "creator"],
  ["brand", "Brand / local business", "Register your business and publish campaigns once it is verified.", "/agency/new?as=brand", "brand"],
  ["agency", "Agency", "Register your agency and publish campaigns once it is verified.", "/agency/new", "agency"],
] as const;

const load = () => api<Me & { agencies: unknown[]; pr?: boolean }>("creator", "/me");

/** Where sign-in lands. New people choose a side, and people already set up are sent on. */
export default function Welcome() {
  const { data, error, reload } = useLoad(load);
  // The side picked before sign-in decides first. People already set up skip the question.
  const role = data ? readRole() : "";
  // An account has one role, so an existing one wins. Older accounts with both keep their pick.
  const to = !data ? ""
    : data.agencies.length && !(role === "creator" && data.creatorProfile) ? "/agency"
    : data.creatorProfile ? "/home"
    : data.pr ? "/pr"
    : role === "brand" ? "/agency/new?as=brand" : role === "agency" ? "/agency/new"
    : role === "creator" ? "/onboarding"
    : "";
  useEffect(() => { if (to) location.replace(to); }, [to]);
  if (!data || to) return <Pending error={error} retry={reload} />;
  return (<AuthShell wide promises={false}>
    <h1>How will you use Fusio?</h1>
    <p className="fa-sub">Pick the one that fits you today. You can always add the other side later.</p>
    <div className="fa-choices">{cards.map(([id, name, text, href, word]) => (
      <section key={id} className="fa-choice">
        <Icon name={id} />
        <div><h2>{name}</h2><p className="fa-sub">{text}</p><Link href={href}>Continue as {word}</Link></div>
      </section>
    ))}</div>
    <p className="fa-hint">Invited to an agency team? Open your invite link again.</p>
  </AuthShell>);
}
