"use client";
import Link from "next/link";
import { useEffect } from "react";
import { CaretRight, Storefront, Users, VideoCamera } from "@fusio/ui";
import { AuthShell } from "../../../../features/auth/shell";
import { api, useLoad, type Me } from "../../../../lib/api";
import { Pending } from "../../load";
import { readRole } from "../../../../lib/role";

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
    // Agency-invited PRs without a creator profile land on their invited sheets.
    // Approved PRs are creators first, so they land on /home and toggle into PR mode.
    : data.pr ? "/pr"
    : role === "brand" ? "/agency/new?as=brand" : role === "agency" ? "/agency/new"
    : role === "creator" ? "/onboarding"
    : "";
  useEffect(() => { if (to) location.replace(to); }, [to]);
  if (!data || to) return <Pending error={error} retry={reload} />;
  return (<AuthShell wide promises={false}>
    <h1>How will you use Fusio?</h1>
    <Link className="card card-plum fa-choice" href="/onboarding"><span className="tile"><VideoCamera size={20} aria-hidden /></span><span><b>I&apos;m a creator</b><small>See paid deals near you. No follower minimum.</small></span><CaretRight size={20} aria-hidden /></Link>
    <Link className="card card-line fa-choice" href="/agency/new?as=brand"><span className="tile"><Storefront size={20} aria-hidden /></span><span><b>I&apos;m a brand</b><small>Hire local creators for your business</small></span><CaretRight size={20} aria-hidden /></Link>
    <Link className="card card-line fa-choice" href="/agency/new"><span className="tile"><Users size={20} aria-hidden /></span><span><b>I&apos;m an agency</b><small>Run campaigns for many brands</small></span><CaretRight size={20} aria-hidden /></Link>
    <p className="muted small fa-center">Invited to an agency team? Open your invite link again.</p>
  </AuthShell>);
}
