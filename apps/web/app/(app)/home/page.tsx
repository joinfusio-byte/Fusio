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
  const { data, error, reload } = useLoad(load);
  if (!data) return <Pending error={error} retry={reload} />;
  const shown = data.items.map(toCard).filter((c) => (cat === "All" || c.category === cat) && `${c.title} ${c.area}`.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <h1>Paid campaigns in Coimbatore</h1>
    <input className="input" aria-label="Search campaigns" placeholder="Search title or area" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="row">{["All", "Food", "Beauty", "Fashion"].map((x) => <button key={x} className={`chip${x === cat ? " sel" : ""}`} aria-pressed={x === cat} onClick={() => setCat(x)}>{x}</button>)}</div>
    <div className="grid g3">{shown.map((c) => <CampaignCard key={c.slug} c={c} />)}</div>
    {!shown.length && <EmptyState title="No campaigns match"><button type="button" className="btn btn-primary" onClick={() => { setQ(""); setCat("All"); }}>Show all campaigns</button></EmptyState>}
  </>);
}
