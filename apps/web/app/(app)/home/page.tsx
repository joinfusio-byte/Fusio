"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CampaignCard, CardSkeletons } from "../../card";
import { api, toCard, useLoad, type ApiCampaign, type Me, type Options, apiAll } from "../../../lib/api";
import { Pending, useGuest } from "../load";
import { BorderBeam, NumberTicker } from "../../../components/ui/magic";
import { Icon } from "../glyph";
import { FilterButton, FilterSheet, activeCount, matches, none, order, toItem } from "../discover/filters";
import { profileDone, type Application } from "../../../lib/api";

// Signed-out visitors and accounts without a profile keep the usual order.
const load = async () => {
  const [list, me, options] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me>("creator", "/me").catch(() => null), api<Options>("creator", "/options").catch(() => null)]);
  const profile = me?.creatorProfile ?? null;
  // Counts are extras: if one fails, its tile shows a dash and the campaigns still load.
  const [apps, saved] = profile ? await Promise.all([apiAll<Application>("creator", "/me/applications").catch(() => null), apiAll<ApiCampaign>("creator", "/me/saved").catch(() => null)]) : [null, null];
  const count = (...s: string[]) => apps?.items.filter((a) => s.includes(a.status)).length ?? "–";
  const stats = [["/my-campaigns", "send", count("Applied", "Shortlisted"), "Active applications"], ["/my-campaigns", "done", count("Selected", "Content Submitted", "Approved", "Paid"), "Accepted"], ["/saved", "bookmark", saved?.items.length ?? "–", "Saved"]] as const;
  const picked = apps?.items.some((a) => a.status === "Selected") ?? false;
  return { items: list.items, name: me?.name.split(" ")[0] ?? "", stats, picked, profile, categories: options?.categories ?? [] };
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
  const next = !p ? null
    : data.picked ? { title: "Send your content", text: "You were picked for a campaign.", href: "/deliverables", action: "Open deliverables" }
    : !p.instagram ? { title: "Add your Instagram", text: "Brands look at it first. Your follower count stays self-reported until Fusio checks it.", href: "/profile", action: "Add Instagram" }
    : done < 100 ? { title: "Complete your profile", text: "Add portfolio links and your reel rate.", href: "/profile", action: "Complete profile", progress: true }
    : p.instagramStatus === "none" ? { title: "Get your Instagram checked", text: "Fusio checks a code in your bio. Your follower count is self-reported until then.", href: "/profile", action: "Start the check" }
    : null;
  return (<div className="p4">
    <div className={`p4-top${data.profile ? " rail" : ""}`}>
      <div className="p4-greet">
        <h1>{guest ? <>Creator campaigns in <mark>Coimbatore</mark></> : <><span className="lt">Find your next</span> collab{data.name ? `, ${data.name}` : ""}</>}</h1>
        <p className="muted">{guest ? "Paid and barter campaigns from verified local brands - browse first, join when you are ready to apply." : "New campaigns from verified brands near you."}</p>
        {guest && <div className="p4-intro">
          <p><b>New to Fusio?</b> Join free, set up your creator profile, and apply with pay, deliverables and deadline agreed before work begins.</p>
          <Link className="btn btn-primary" href="/signup?as=creator">Join Fusio</Link>
          <a className="btn btn-outline" href="#campaigns">Browse campaigns</a>
        </div>}
      </div>
      {data.profile && <aside className="p4-rail" aria-label="Your progress">
        <div className="p4-stats">{data.stats.map(([href, , n, label]) => <Link key={label} href={href}><b>{typeof n === "number" ? <NumberTicker value={label === "Saved" ? n + change : n} /> : n}</b><span>{label}</span></Link>)}</div>
        {next && <div className="p4-profile">
          <BorderBeam />
          <h2>{next.title}</h2>
          <p className="muted small">{next.text}</p>
          {next.progress && <div><progress max={100} value={done} aria-label="Profile completeness" /><b>{done}%</b></div>}
          <Link className="btn p4-ink" href={next.href}>{next.action}</Link>
        </div>}
      </aside>}
      <div className="p4-search">
        <input className="input" type="search" aria-label="Search campaigns or locations" placeholder="Search campaigns or locations" value={q} onChange={(e) => setF({ ...f, q: e.target.value })} />
        <FilterButton active={active} onClick={() => sheet.current?.showModal()} />
      </div>
      <div className="p4-chips" role="group" aria-label="Category">{[...new Set(["All", ...data.categories, "Other"])].map((x) => <button key={x} type="button" className={`chip${x === cat ? " sel" : ""}`} aria-pressed={x === cat} onClick={() => setF({ ...f, category: x === "All" ? "" : x })}>{x}</button>)}</div>
    </div>
    {data.profile && <nav className="fx-tools" aria-label="Shortcuts">
      {([["/deliverables", "Content", "send"], ["/profile/passport", "Passport", "done"], ["/profile/kit", "Media kit", "profile"], ["/profile/invoices", "Invoices", "clipboard"]] as const).map(([href, label, icon]) => <Link key={href} href={href}><i><Icon name={icon} /></i>{label}</Link>)}
    </nav>}
    <div className="p4-section" id="campaigns"><h2>{data.profile ? "Recommended for you" : "All campaigns"}</h2><Link href="/discover">View all</Link></div>
    <div className="cc-grid">{shown.map((c) => <CampaignCard key={c.id} c={c} heading="h3" />)}</div>
    {!shown.length && <div className="p4-empty">
      <h3>{q ? `No campaigns match “${q}”` : cat === "All" ? "No campaigns match" : `No ${cat} campaigns right now`}</h3>
      <p>New campaigns are listed through the week. Try another category, or see everything open in Coimbatore.</p>
      <div><button type="button" className="btn btn-primary" onClick={() => setF(none)}>Show all campaigns</button></div>
    </div>}
    {soon.length > 0 && !q && !active && <>
      <div className="p4-section"><h2>Closing this week</h2><Link href="/discover?days=7">View all</Link></div>
      <div className="cc-grid">{soon.map((c) => <CampaignCard key={c.id} c={c} heading="h3" />)}</div>
    </>}
    <FilterSheet sheet={sheet} shown={shown.length} items={items} followers={followers} f={f} setF={setF} sort={sort} setSort={setSort} />
  </div>);
}
