"use client";
import { BadgeCheck, Bookmark, ClipboardList, Plus, Search, Send, Tag, Users } from "@fusio/ui";
import Link from "next/link";
import { CampaignCard, CardSkeletons } from "../../../../features/campaigns/card";
import { api, toCard, useLoad, type ApiCampaign, type Me, apiAll, profileDone, type Application } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import "../../../../features/campaigns/home.css";
import { order, toItem } from "../discover/filters";
import { Shortcuts, Stats, type Shortcut } from "../../../../features/shell/home-kit";

// Home curates; Discover searches and filters. No search or filter state here.
const load = async () => {
  const [list, me] = await Promise.all([apiAll<ApiCampaign>("creator", "/campaigns"), api<Me & { agencies: unknown[] }>("creator", "/me").catch(() => null)]);
  const profile = me?.creatorProfile ?? null;
  // The count is an extra: if it fails, the line is left out and the campaigns still load.
  const apps = profile ? await apiAll<Application>("creator", "/me/applications").catch(() => null) : null;
  const inProgress = apps?.items.filter((a) => a.status === "Applied" || a.status === "Shortlisted").length ?? 0;
  // Whose turn it is: picked or draft-approved work waits on the creator.
  const action = (apps?.items ?? []).filter((a) => a.status === "Selected" || a.status === "Approved");
  return { action, items: list.items, name: me?.name.split(" ")[0] ?? "", inProgress, profile, needsProfile: !!me && !profile && !me.agencies.length };
};

export default function Home() {
  const guest = useGuest();
  const { data, error, reload } = useLoad(load, true);
  if (!data) return error ? <Pending error={error} retry={reload} /> : <CardSkeletons />;
  const items = data.items.map(toItem);
  const week = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const soon = data.items.filter((c) => c.deadline.slice(0, 10) <= week).slice(0, 3);
  const soonIds = new Set(soon.map((c) => c.id));
  // A campaign closing this week is not repeated under Recommended.
  const shown = order(items.filter((i) => !soonIds.has(i.raw.id)), "", data.profile).slice(0, 6).map((i) => i.card);
  const done = profileDone(data.profile);
  // One profile next step at a time. Picked work is the action list above, not
  // a second card saying the same thing. Instagram is never read by the app,
  // so nothing here says "synced".
  const p = data.profile;
  const next = !p ? (data.needsProfile ? { title: "Complete your profile", text: "Add your area, niche and Instagram so brands can get to know you.", href: "/profile", action: "Complete profile" } : null)
    : !p.instagram ? { title: "Add your Instagram", text: "Brands look at it first. Your follower count stays self-reported until Fusio checks it.", href: "/profile", action: "Add Instagram" }
    : done < 100 ? { title: "Complete your profile", text: "Finish the steps that are still open.", href: "/profile", action: "Complete profile", progress: true }
    : p.instagramStatus === "none" ? { title: "Get your Instagram checked", text: "Fusio checks a code in your bio. Your follower count is self-reported until then.", href: "/profile", action: "Start the check" }
    : null;
  const stats: [string, number, string][] = ([
    ["In progress", data.inProgress, "/my-campaigns"],
    ["Waiting on you", data.action.length, "/deliverables"],
    ["Open campaigns", items.length, "/discover"],
  ] as [string, number, string][]).filter(([, value]) => value > 0);
  const shortcuts: Shortcut[] = guest ? [
    ["/discover", "Discover", "Every open campaign", Search],
    ["/circles", "Circles", "City and interest groups", Users],
    ["/signup?as=creator", "Join Fusio", "Apply when a brief fits", Plus],
  ] : [
    ["/discover", "Discover", "Filter by city, pay, deadline", Search],
    ["/my-campaigns", "My campaigns", "From applied to paid", ClipboardList],
    ["/deliverables", "Deliverables", "Send content and links", Send],
    ["/saved", "Saved", "Campaigns you kept", Bookmark],
    ["/circles", "Circles", "City and interest groups", Users],
    ["/profile/passport", "Work Passport", "Your finished work", BadgeCheck],
  ];
  return (<div className="hm">
    <header className="hm-head">
      {<p className="hm-hello">Vanakkam{data.name ? <>, <b>{data.name}</b></> : ", creator"}</p>}<h1>{guest ? <><span>Creator campaigns</span> in your city</> : <><span>Find your next</span> collab</>}</h1>
      {guest && <><p>Paid and barter campaigns from verified local brands. Join when you are ready to apply.</p>
        <Link className="btn btn-primary" href="/signup?as=creator">Join Fusio</Link></>}
    </header>
    {!guest && <Stats items={stats} />}
    {/* Action first: work waiting on the creator sits above new deals, on
        phone and desktop alike. */}
    {data.action.length > 0 && <section aria-label="Needs your action">
      <div className="hm-title"><h2>Needs your action</h2><Link href="/deliverables">Open deliverables</Link></div>
      <div className="hm-actions">{data.action.slice(0, 3).map((a) => (
        <article key={a.id} className="hm-action">
          <span className="hm-pill">Needs your action</span>
          <div className="hm-action-text">
            <h3>{a.campaignTitle}</h3>
            <p>{a.status === "Approved" ? "Draft approved — post it and add the live link." : `You were picked by ${a.agencyName}. Send your content.`}</p>
          </div>
          <Link className="btn btn-primary" href="/deliverables">{a.status === "Approved" ? "Add live link" : "Send content"}</Link>
        </article>
      ))}</div>
    </section>}
    <div className="hx-cols hx-split">
    {next && <section className="hm-next hx-top" aria-label="Your next step">
      <h2>{next.title}</h2>
      <p>{next.text}</p>
      {next.progress && <div className="hm-bar"><progress max={100} value={done} aria-label="Profile completeness" /><b>{done}%</b></div>}
      <Link className="btn btn-primary" href={next.href}>{next.action}</Link>
    </section>}
    <div className="hx-main">
    {soon.length > 0 && <section aria-label="Closing this week">
      <div className="hm-title"><h2>Closing this week</h2><Link href="/discover?days=7">View all closing soon</Link></div>
      <div className="hm-swipe">{soon.map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
    </section>}
    {(shown.length > 0 || !items.length) && <section aria-label="Campaigns" id="campaigns">
      <div className="hm-title"><h2>{data.profile ? "Recommended for you" : "All campaigns"}</h2>{items.length > 0 && <Link href="/discover">View all campaigns</Link>}</div>
      <div className="hm-grid">{shown.map((c) => <CampaignCard key={c.id} c={c} heading="h3" />)}</div>
      {!items.length && <div className="hm-empty">
        <span className="hm-icon" aria-hidden><Tag size={24} /></span>
        <h3>No open campaigns yet</h3>
        <p>Check back soon.</p>
        <Link className="btn btn-primary" href="/circles">Visit Circles</Link>
      </div>}
    </section>}
    </div>
    <Shortcuts items={shortcuts} className="hx-bottom" />
    </div>
  </div>);
}
