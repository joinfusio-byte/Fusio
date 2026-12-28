"use client";
import { useState } from "react";
import { CampaignCard } from "../../../card";

const inr = (n: string) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function NewCampaign() {
  const [f, setF] = useState({ title: "", category: "Food", area: "", min: "3000", max: "5000", work: "1 Reel + 2 Stories", followers: "5K–30K followers", deadline: "" });
  const [done, setDone] = useState(false);
  const badRange = Number(f.max) < Number(f.min);
  const field = (key: keyof typeof f, label: string, type = "text") => (
    <label>{label}<input className="input" type={type} min={type === "number" ? 1 : undefined} required value={f[key]} onChange={(e) => { setF({ ...f, [key]: e.target.value }); setDone(false); }} /></label>
  );
  const date = f.deadline ? new Date(f.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }) : "-";
  return (<>
    <h1>Create campaign</h1>
    <div className="grid g2" style={{ alignItems: "start" }}>
      <form className="card col" onSubmit={(e) => { e.preventDefault(); if (!badRange) setDone(true); }}>
        {field("title", "Title")}
        <label>Category<select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}><option>Food</option><option>Beauty</option><option>Fashion</option></select></label>
        {field("area", "Area in Coimbatore")}{field("min", "Minimum pay (₹)", "number")}{field("max", "Maximum pay (₹)", "number")}
        {badRange && <p role="alert">Maximum pay must be at least the minimum.</p>}
        {field("work", "Deliverables")}{field("followers", "Follower range")}{field("deadline", "Apply by", "date")}
        <button className="btn btn-primary">Publish</button>
        {done && <p role="status">Demo only: nothing was published or saved.</p>}
      </form>
      <section aria-label="Creator preview"><CampaignCard action={false} c={{ slug: "preview", title: f.title || "Your campaign title", category: f.category, area: f.area || "Area", pay: `${inr(f.min)}–${inr(f.max)}`, work: f.work, followers: f.followers, deadline: date, agency: "Your agency", cover: f.category === "Fashion" ? "" : f.category.toLowerCase() }} /></section>
    </div>
  </>);
}
