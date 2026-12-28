"use client";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { CampaignCard } from "../../card";
import { api, toCard, useLoad, type ApiCampaign, type Page } from "../../../lib/api";
import { Pending } from "../load";

const load = () => api<Page<ApiCampaign>>("creator", "/campaigns?limit=50");

export default function Home() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [pay, setPay] = useState(0);
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const shown = data.items.filter((c) => c.maxPaise >= pay).map(toCard).filter((c) => (cat === "All" || c.category === cat) && `${c.title} ${c.area}`.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <h1>Paid campaigns in Coimbatore</h1>
    <input className="input" aria-label="Search campaigns" placeholder="Search title or area" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="row">{["All", "Food", "Beauty", "Fashion", "Lifestyle", "Other"].map((x) => <button key={x} className={`chip${x === cat ? " sel" : ""}`} aria-pressed={x === cat} onClick={() => setCat(x)}>{x}</button>)}</div>
    <label>Pays up to at least<select className="input" value={pay} onChange={(e) => setPay(Number(e.target.value))}><option value={0}>Any amount</option><option value={300000}>₹3,000</option><option value={500000}>₹5,000</option><option value={1000000}>₹10,000</option></select></label>
    <div className="grid g3">{shown.map((c) => <CampaignCard key={c.slug} c={c} />)}</div>
    {!shown.length && <EmptyState title="No campaigns match"><button type="button" className="btn btn-primary" onClick={() => { setQ(""); setCat("All"); setPay(0); }}>Show all campaigns</button></EmptyState>}
  </>);
}
