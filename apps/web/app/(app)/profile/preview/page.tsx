"use client";
import Link from "next/link";
import { useState } from "react";
import { api, type Me } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import { CreatorView } from "../../creator-view";

export default function Preview() {
  const [note, setNote] = useState("");
  const guest = useGuest();
  const copy = () => api<Me>("creator", "/me")
    .then((me) => navigator.clipboard.writeText(`${location.origin}/agency/creators/${me.id}`))
    .then(() => setNote("Link copied."), () => setNote("The link could not be copied."));
  if (guest !== false) return <Pending error={guest ? "Sign in first." : undefined} retry={() => {}} />;
  return (<>
    <p className="muted">This is what verified agencies see. Your phone number is never shown here.</p>
    <div className="row" style={{ flexWrap: "wrap" }}>
      <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy profile link</button>
      <Link className="btn btn-outline" href="/profile">Edit profile</Link>
    </div>
    {note && <p role="status" className="small">{note}</p>}
    <CreatorView id="me" />
  </>);
}
