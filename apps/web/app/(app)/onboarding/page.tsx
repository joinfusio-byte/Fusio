"use client";
import Link from "next/link";
import { useState } from "react";

export default function Onboarding() {
  const [done, setDone] = useState(false);
  if (done) return <section className="card col"><h1>Profile ready</h1><p role="status">Demo only: nothing was saved.</p><Link className="btn btn-primary" href="/home">Browse campaigns</Link></section>;
  return (
    <form className="card col" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <h1>Set up your creator profile</h1>
      <label>Name<input className="input" required maxLength={80} /></label>
      <label>Area in Coimbatore<input className="input" required maxLength={80} /></label>
      <label>Main niche<select className="input">{["Food", "Beauty", "Fashion", "Lifestyle"].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label>Followers<input className="input" type="number" min="0" required /></label>
      <button className="btn btn-primary">Finish</button>
    </form>
  );
}
