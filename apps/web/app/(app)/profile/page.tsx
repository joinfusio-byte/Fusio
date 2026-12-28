"use client";
import Link from "next/link";
import { useState } from "react";

export default function Profile() {
  const [saved, setSaved] = useState(false);
  return (<>
    <section className="card col">
      <div className="row"><span className="avatar av-a">P</span><div><h1>Priya (sample)</h1><p className="muted">@priya.sample · Coimbatore · Food, Lifestyle</p></div></div>
      <span className="badge b-closing">Instagram not verified</span>
    </section>
    <div className="grid g3">{[["Followers", "12.4K"], ["Engagement", "4.8%"], ["Average views", "8.1K"]].map(([label, value]) => <div key={label} className="card stat"><div className="lab">{label}</div><div className="val">{value}</div><p className="muted">Self-reported sample</p></div>)}</div>
    <form className="card col" onSubmit={(e) => { e.preventDefault(); setSaved(true); }} onChange={() => setSaved(false)}>
      <h2>Edit profile</h2>
      <label>Bio<textarea className="input" rows={3} maxLength={300} defaultValue="Food and lifestyle creator from Coimbatore." /></label>
      <label>Languages<input className="input" defaultValue="English, Tamil" /></label>
      <label>Starting rate per Reel (₹)<input className="input" type="number" min="0" defaultValue={3000} required /></label>
      <button className="btn btn-primary">Save</button>
      {saved && <p role="status">Demo only: changes are lost when you leave this page.</p>}
    </form>
    <div className="row" style={{ flexWrap: "wrap" }}>{[["/notifications", "Notifications"], ["/saved", "Saved campaigns"], ["/deliverables", "Deliverables"], ["/onboarding", "Set up profile"]].map(([href, label]) => <Link key={href} className="btn btn-outline" href={href!}>{label}</Link>)}</div>
  </>);
}
