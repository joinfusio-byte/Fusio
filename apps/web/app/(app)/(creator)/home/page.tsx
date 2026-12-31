"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CampaignCard, CardSkeletons } from "../../../../features/campaigns/card";
import { api, toCard, useLoad, type ApiCampaign, type Me, type Options, apiAll } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import "../../../../features/campaigns/home.css";
import { FilterButton, FilterSheet, activeCount, matches, none, order, toItem } from "../discover/filters";
import { profileDone, type Application } from "../../../../lib/api";

// Signed-out visitors and accounts without a profile keep the usual order.
const load = async () => {
  const [list, me, options] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me & { agencies: unknown[] }>("creator", "/me").catch(() => null), api<Options>("creator", "/options").catch(() => null)]);
  const profile = me?.creatorProfile ?? null;
  // Counts are extras: if one fails, its tile shows a dash and the campaigns still load.
  const [apps, saved] = profile ? await Promise.all([apiAll<Application>("creator", "/me/applications").catch(() => null), apiAll<ApiCampaign>("creator", "/me/saved").catch(() => null)]) : [null, null];
  const count = (...s: string[]) => apps?.items.filter((a) => s.includes(a.status)).length ?? "–";
  const stats = [["/my-campaigns", "send", count("Applied", "Shortlisted"), "Active applications"], ["/my-campaigns", "done", count("Selected", "Content Submitted", "Approved", "Paid"), "Accepted"], ["/saved", "bookmark", saved?.items.length ?? "–", "Saved"]] as const;
  const picked = apps?.items.some((a) => a.status === "Selected") ?? false;
  return { items: list.items, name: me?.name.split(" ")[0] ?? "", stats, picked, profile, needsProfile: !!me && !profile && !me.agencies.length, categories: options?.categories ?? [] };
};

export default function Home() {
  const guest = useGuest();
  const [f, setF] = useState(none);
  const [sort, setSort] = useState("");
  const [change, setChange] = useState(0);
  useEffect(() => {
    const count = (e: Event) => setChange((n) => n + ((e as CustomEvent<{ on: boolean }>).detail.on ? 1 : -1));
    addEventListener("fusio-saved", count);
    return () => removeEventListener("fusio-saved", count);
  }, []);
  const sheet = useRef<HTMLDialogElement>(null);
  const q = f.q, cat = f.category || "All";
  const { data, error, reload } = useLoad(load, true);
  if (!data) return error ? <Pending error={error} retry={reload} /> : <CardSkeletons />;
  const items = data.items.map(toItem);
  const followers = data.profile?.followers;
  const active = activeCount(f);
  const shown = order(items.filter((i) => matches(i, f, followers)), sort, data.profile).map((i) => i.card);
  const week = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const soon = data.items.filter((c) => c.deadline.slice(0, 10) <= week).slice(0, 3).map(toCard);
  const done = profileDone(data.profile);
  // One next step at a time, most urgent first. Instagram is never read by the app, so nothing here says "synced".
  const p = data.profile;
  const next = !p ? (data.needsProfile ? { title: "Complete your profile", text: "Add your area, niche and Instagram so brands can get to know you.", href: "/profile", action: "Complete profile" } : null)
    : data.picked ? { title: "Send your content", text: "You were picked for a campaign.", href: "/deliverables", action: "Open deliverables" }
    : !p.instagram ? { title: "Add your Instagram", text: "Brands look at it first. Your follower count stays self-reported until Fusio checks it.", href: "/profile", action: "Add Instagram" }
    : done < 100 ? { title: "Complete your profile", text: "Finish the steps that are still open.", href: "/profile", action: "Complete profile", progress: true }
    : p.instagramStatus === "none" ? { title: "Get your Instagram checked", text: "Fusio checks a code in your bio. Your follower count is self-reported until then.", href: "/profile", action: "Start the check" }
    : null;
  return (<div className={`hm${data.profile ? " hm-rail" : ""}`}>
    <header className="hm-head">
      {!guest && data.name && <p className="hm-hello">Vanakkam, <b>{data.name}</b></p>}<h1>{guest ? <><span>Creator campaigns</span> in your city</> : <><span>Find your next</span> collab</>}</h1>
      {guest && <><p>Paid and barter campaigns from verified local brands. Join when you are ready to apply.</p>
        <Link className="btn btn-primary" href="/signup?as=creator">Join Fusio</Link></>}
    </header>
    {(data.profile || next) && <aside className="hm-side" aria-label="Your next step and progress">
      {/* Tiles first: they stay put when the next-step card goes away. */}
      {data.profile && <div className="hm-stats">{data.stats.map(([href, , n, label]) => <Link key={label} href={href}><b>{typeof n === "number" && label === "Saved" ? n + change : n}</b><span>{label}</span></Link>)}</div>}
      {next && <section className="hm-next">
        <h2>{next.title}</h2>
        <p>{next.text}</p>
        {next.progress && <div className="hm-bar"><progress max={100} value={done} aria-label="Profile completeness" /><b>{done}%</b></div>}
        <Link className="btn btn-primary" href={next.href}>{next.action}</Link>
      </section>}
    </aside>}
    <div className="hm-main">
      {soon.length > 0 && !q && !active && <section aria-label="Closing this week">
        <div className="hm-title"><h2>Closing this week</h2><Link href="/discover?days=7">View all</Link></div>
        <div className="hm-swipe">{soon.map((c) => <CampaignCard key={c.id} c={c} heading="h3" />)}</div>
      </section>}
      <section aria-label="Campaigns" id="campaigns">
        <div className="hm-title"><h2>{data.profile ? "Recommended for you" : "All campaigns"}</h2>{items.length > 0 && <Link href="/discover">View all</Link>}</div>
        <div className="hm-grid">{shown.slice(0, 6).map((c) => <CampaignCard key={c.id} c={c} heading="h3" />)}</div>
        {!items.length && <div className="hm-empty">
          <h3>No open campaigns yet</h3>
          <p>Check back soon.</p>
          <Link className="btn btn-outline" href="/circles">Visit Circles</Link>
        </div>}
        {items.length > 0 && !shown.length && <div className="hm-empty">
          <h3>No campaigns match</h3>
          <p>Try another category, or show everything that is open.</p>
          <button type="button" className="btn btn-primary" onClick={() => setF(none)}>Show all campaigns</button>
        </div>}
      </section>
    </div>
  </div>);
}
