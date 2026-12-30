"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, P3 } from "../p3";
import { api, useLoad, type Me } from "../../../lib/api";
import { Pending } from "../load";
import { readRole } from "../../../lib/role";

const cards = [
  ["creator", "Creator", "Set up your profile and apply to campaigns.", "/onboarding", "creator"],
  ["brand", "Brand / local business", "Register your business and publish campaigns once it is verified.", "/agency/new?as=brand", "brand"],
  ["agency", "Agency", "Register your agency and publish campaigns once it is verified.", "/agency/new", "agency"],
] as const;

const load = () => api<Me & { agencies: unknown[]; pr?: boolean }>("creator", "/me");

/** Where sign-in lands. New people choose a side, and people already set up are sent on. */
export default function Welcome() {
  const [pick, setPick] = useState("creator");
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
  return (<P3 note="Quick connections. Real collaborations.">
    <div className="p3-welcome">
      <p className="p3-kicker">Paid &amp; barter · Coimbatore first</p>
      <h1>How will you<br />use <mark>Fusio?</mark></h1>
      <p className="p3-sub">Pick the one that fits you today. You can always add the other side later.</p>
      <div className="p3-cards">{cards.map(([id, name, text, href, word]) => (
        <section key={id} className={pick === id ? "p3-card on" : "p3-card"} onClick={() => setPick(id)} onFocus={() => setPick(id)}>
          <Icon name={id} />
          <h2>{name}</h2>
          <p>{text}</p>
          <Link className="p3-btn" href={href}>Continue as {word}</Link>
        </section>
      ))}</div>
      <p className="p3-sub">Invited to an agency team? Open your invite link again.</p>
    </div>
  </P3>);
}
