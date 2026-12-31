"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ratingText, useLoad, type Me } from "../../../../../lib/api";
import { Pending, useGuest } from "../../../load";
import { AgencyCard, type CardData } from "../card";
import { ProfileTabs } from "../tabs";
import { ProfileHero } from "../hero";
import "../../../../../features/profile/profile.css";

const load = async () => {
  const [me, card] = await Promise.all([api<Me>("creator", "/me"), api<CardData & { rating?: number | null; reviews?: number }>("creator", "/creators/me")]);
  return { me, card };
};

export default function Preview() {
  const [note, setNote] = useState("");
  const guest = useGuest();
  const { data, error, reload } = useLoad(load, true);
  // A new photo from the top card shows in the preview card too.
  useEffect(() => {
    const refresh = () => void reload();
    addEventListener("photo-changed", refresh);
    return () => removeEventListener("photo-changed", refresh);
  }, [reload]);
  // With data already in memory, do not wait for the sign-in check again.
  if (guest || (guest === undefined && !data)) return <Pending error={guest ? "Sign in first." : undefined} retry={() => {}} />;
  if (!data) return <Pending error={error} retry={reload} />;
  const { me, card } = data;
  const copy = () => navigator.clipboard.writeText(`${location.origin}/agency/creators/${me.id}`)
    .then(() => setNote("Link copied."), () => setNote("The link could not be copied."));
  // What agencies do not see yet because it is still blank.
  const blank = [!card.bio && "about you", !card.portfolio?.trim() && "portfolio link", card.fromPaise == null && "rates", card.avgViews == null && "reel views", card.engagementRate == null && "engagement rate"].filter(Boolean);
  return (
    <div className="pf"><div className="pfs">
      <div className="pfs-side">
        <ProfileHero me={me} />
        <ProfileTabs on="preview" />
      </div>
      <div className="p7">
        <p className="p7-muted">This is what verified agencies see. Your phone number is never shown here.</p>
        <AgencyCard data={{ ...card, reviewText: card.reviews === undefined ? undefined : ratingText(card.rating, card.reviews) }} />
        {blank.length > 0 && <p className="p7-muted">Not on your card yet: {blank.join(", ")}. <Link href="/profile">Add them</Link></p>}
        <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy profile link</button>
        {note && <p role="status" className="small">{note}</p>}
      </div>
    </div></div>
  );
}
