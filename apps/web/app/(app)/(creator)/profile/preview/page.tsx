"use client";
import Link from "next/link";
import { useCallback, useState } from "react";
import { api, profileDone, ratingText, useLoad, type Me } from "../../../../../lib/api";
import { Pending, useGuest } from "../../../load";
import { AgencyCard, type CardData } from "../card";
import { ProfileTabs } from "../tabs";
import "../../../../../features/profile/profile.css";

export default function Preview() {
  const [note, setNote] = useState("");
  const guest = useGuest();
  const load = useCallback(async () => {
    const [me, card] = await Promise.all([api<Me>("creator", "/me"), api<CardData & { rating?: number | null; reviews?: number }>("creator", "/creators/me")]);
    return { me, card };
  }, []);
  const { data, error, reload } = useLoad(load);
  if (guest !== false) return <Pending error={guest ? "Sign in first." : undefined} retry={() => {}} />;
  if (!data) return <Pending error={error} retry={reload} />;
  const { me, card } = data;
  const copy = () => navigator.clipboard.writeText(`${location.origin}/agency/creators/${me.id}`)
    .then(() => setNote("Link copied."), () => setNote("The link could not be copied."));
  const done = profileDone(me.creatorProfile);
  return (
    <div className="p7 p7-narrow">
      <h1>Your <b>profile</b></h1>
      <ProfileTabs on="preview" />
      <p className="p7-safe">This is what verified agencies see. Your phone number is never shown here.</p>
      <div className="p7-actions">
        <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy profile link</button>
        <Link className="btn btn-outline" href="/profile">Edit profile</Link>
      </div>
      {note && <p role="status" className="small">{note}</p>}
      <AgencyCard data={{ ...card, reviewText: card.reviews === undefined ? undefined : ratingText(card.rating, card.reviews) }} />
      {done < 100 && <p className="p7-muted"><b>For you only:</b> your profile is {done}% complete. <Link href="/profile">Add what is missing</Link></p>}
    </div>
  );
}
