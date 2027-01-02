"use client";
import { BadgeCheck, Bookmark, EmptyState, Send } from "@fusio/ui";
import Link from "next/link";
import { CampaignCard, CardSkeletons } from "../../../../features/campaigns/card";
import { api, toCard, useLoad, type ApiCampaign, type Me, apiAll, profileDone, type Application } from "../../../../lib/api";
import { Pending, useGuest } from "../../load";
import "../../../../features/campaigns/home.css";
import { order, toItem } from "../discover/filters";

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
  const links = [["/saved", "Saved", Bookmark], ["/deliverables", "Deliverables", Send], ["/profile/passport", "Work Passport", BadgeCheck]] as const;
  const head = (title: string, href?: string, more?: string) => <div className="section-head"><h2>{title}</h2>{href && <Link href={href}>{more}</Link>}</div>;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{guest ? "Creator campaigns in your city" : data.name ? `Vanakkam, ${data.name}` : "Vanakkam"}</h1>
          <p>{guest ? "Paid and barter campaigns from verified local brands. Join when you are ready to apply." : data.action.length ? `${data.action.length} ${data.action.length === 1 ? "collab is" : "collabs are"} waiting on you.` : "Find your next local collab."}</p>
        </div>
        {guest && <Link className="btn btn-primary" href="/signup?as=creator">Join Fusio</Link>}
      </header>
      {!guest && stats.length > 0 && <div className="ch-stats">{stats.map(([label, value, href]) => <Link key={label} href={href}><b className="money">{value}</b><span>{label}</span></Link>)}</div>}
      <div className="ch-cols">
        {!guest && <aside className="ch-side">
          {next && <section className="card" aria-label="Your next step">
            <h2>{next.title}</h2>
            <p className="muted">{next.text}</p>
            {next.progress && <div className="ch-progress"><progress max={100} value={done} aria-label="Profile completeness" /><b className="num">{done}%</b></div>}
            <Link className="btn btn-secondary" href={next.href}>{next.action}</Link>
          </section>}
          <nav className="chips ch-links" aria-label="Shortcuts">{links.map(([href, label, Icon]) => <Link key={href} className="chip" href={href}><Icon size={16} aria-hidden />{label}</Link>)}</nav>
        </aside>}
        <div className="ch-main">
          {data.action.length > 0 && <section className="section" aria-label="Needs your action">
            {head("Needs your action", "/deliverables", "Open deliverables")}
            {data.action.slice(0, 3).map((a) => (
              <article key={a.id} className="card ch-action">
                <div>
                  <h3>{a.campaignTitle}</h3>
                  <p className="muted">{a.status === "Approved" ? "Draft approved. Post it and add the live link." : `You were picked by ${a.agencyName}. Send your content.`}</p>
                </div>
                <Link className="btn btn-primary" href="/deliverables">{a.status === "Approved" ? "Add live link" : "Send content"}</Link>
              </article>
            ))}
          </section>}
          {soon.length > 0 && <section className="section" aria-label="Closing this week">
            {head("Closing this week", "/discover?days=7", "View all")}
            <div className="camp-grid">{soon.map((c) => <CampaignCard key={c.id} c={toCard(c)} heading="h3" />)}</div>
          </section>}
          {(shown.length > 0 || !items.length) && <section className="section" aria-label="Campaigns" id="campaigns">
            {head(data.profile ? "Recommended for you" : "All campaigns", items.length ? "/discover" : undefined, "View all")}
            {shown.length > 0 && <div className="camp-grid">{shown.map((c) => <CampaignCard key={c.id} c={c} heading="h3" />)}</div>}
            {!items.length && <EmptyState title="No open campaigns yet" action={<Link className="btn btn-primary" href="/circles">Visit Circles</Link>}>Check back soon.</EmptyState>}
          </section>}
        </div>
      </div>
    </div>
  );
}
