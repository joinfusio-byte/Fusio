"use client";
import Link from "next/link";
import { useEffect } from "react";
import { CaretRight, MapPin, Star, Storefront, Users, VideoCamera } from "@fusio/ui";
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
  return (<AuthShell wide promises={false}><div className="fw-layout"><div className="fw-left">
    <h1 className="fw-head">Quick connections.<br /><b>Real collaborations.</b></h1>
    <div className="fw-map" aria-hidden>
      <span className="fw-road fw-road-a" /><span className="fw-road fw-road-b" />
      <span className="fw-pin fw-pin-a"><i><Storefront size={13} /></i>Cafe</span>
      <span className="fw-pin fw-pin-b"><i><Star size={13} /></i>Salon</span>
      <span className="fw-pin fw-pin-c"><i><VideoCamera size={13} /></i>Boutique</span>
      <span className="fw-you"><MapPin size={24} /></span>
    </div>
    <p className="fw-sub">Same city. Real pay. Zero DM chase.</p>
    </div><div className="fw-right">
    <Link className="fw-hero" href="/onboarding">
      <span><b>I&apos;m a creator</b><small>See paid deals near you. No follower minimum.</small></span>
      <CaretRight size={22} aria-hidden />
    </Link>
    <div className="fw-duo">
      <Link className="fw-mini" href="/agency/new?as=brand">
        <span className="fw-tile fw-tile-lilac"><Storefront size={19} aria-hidden /></span>
        <b>I&apos;m a brand</b><small>Hire local creators for your business</small>
      </Link>
      <Link className="fw-mini" href="/agency/new">
        <span className="fw-tile fw-tile-blush"><Users size={19} aria-hidden /></span>
        <b>I&apos;m an agency</b><small>Run campaigns for many brands</small>
      </Link>
    </div>
    <p className="fa-hint fw-centre">Invited to an agency team? Open your invite link again.</p>
    </div></div>
  </AuthShell>);
}
