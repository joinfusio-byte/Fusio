"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ListGroup, ListRow } from "@fusio/ui";
import { api, ratingText, useLoad, type Me } from "../../../../../lib/api";
import { Pending, useGuest } from "../../../load";
import { AgencyCard, type CardData } from "../card";
import { ProfileTabs } from "../tabs";
import { ProfileHero } from "../hero";
import "../../../../../features/profile/profile.css";

// Card sections that can be blank, with what each one is for.
const prompts = { bio: ["About you", "A few lines on what you make."], portfolio: ["Portfolio link", "Show brands your past work."], rates: ["Rates", "Say where your price starts."], views: ["Reel views", "Your usual views on a reel."], engagement: ["Engagement rate", "How often followers respond."] } as const;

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
  if (guest || (guest === undefined && !data)) return <Pending error={guest ? "Log in first." : undefined} retry={() => {}} />;
  if (!data) return <Pending error={error} retry={reload} />;
  const { me, card } = data;
  const copy = () => navigator.clipboard.writeText(`${location.origin}/agency/creators/${me.id}`)
    .then(() => setNote("Link copied."), () => setNote("The link could not be copied."));
  // What agencies do not see yet because it is still blank.
  const blank = ([!card.bio && "bio", !card.portfolio?.trim() && "portfolio", card.fromPaise == null && "rates", card.avgViews == null && "views", card.engagementRate == null && "engagement"] as const).filter((key) => !!key);
  return (
    <div className="page"><div className="pfs">
      <div className="pfs-side">
        <ProfileHero me={me} />
        <ProfileTabs on="preview" />
      </div>
      <div className="col">
        <p className="muted small">This is what verified agencies see. Your phone number is never shown here.</p>
        <AgencyCard data={{ ...card, reviewText: card.reviews === undefined ? undefined : ratingText(card.rating, card.reviews) }} />
        {blank.length > 0 && <ListGroup title="Not on your card yet">{blank.map((key) => (
          <ListRow key={key} title={prompts[key][0]} sub={prompts[key][1]} end={<Link className="link" href="/profile" aria-label={`Add ${prompts[key][0].toLowerCase()}`}>Add</Link>} />
        ))}</ListGroup>}
        <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy profile link</button>
        {note && <p role="status" className="small">{note}</p>}
      </div>
    </div></div>
  );
}
