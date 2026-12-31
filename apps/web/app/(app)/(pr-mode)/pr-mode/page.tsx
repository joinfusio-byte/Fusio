"use client";
import Link from "next/link";
import { ClipboardList, CurrencyInr, EmptyState, ListChecks, Plus, Users } from "@fusio/ui";
import { inr, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { loadShortlists } from "../../../../features/pr-role/api";
import { PrGuard, agencyText } from "../../../../features/pr-role/ui";
import { Shortcuts, Stats, type Shortcut } from "../../../../features/shell/home-kit";
import "../../../../features/business/business.css";

const shortcuts: Shortcut[] = [
  ["/pr-mode/shortlists", "Shortlists", "Creator lists you built", ListChecks],
  ["/pr-mode/creators", "Creators", "Find and add creators", Users],
  ["/pr-mode/campaigns", "Campaigns", "Your Circle campaigns", ClipboardList],
  ["/pr-mode/new-campaign", "Post in a circle", "Circle only campaign", Plus],
  ["/pr-mode/commission", "Commission", "Expected and earned", CurrencyInr],
];

function PrHome() {
  const { data, error, reload } = useLoad(loadShortlists);
  if (!data) return <Pending noTitle error={error} retry={reload} />;
  const rows = data.flatMap((s) => s.rows);
  const quotes = rows.reduce((sum, r) => sum + (r.quotePaise ?? 0), 0);
  const approved = rows.filter((r) => r.consent === "approved").length;
  const empty = data.find((s) => !s.rows.length);
  const next = !data.length ? { title: "Create your first shortlist", text: "Pick creators for a brand or agency and add their quotes.", href: "/pr-mode/new-shortlist" }
    : empty ? { title: "Add creators", text: `${empty.title} has no creators yet.`, href: `/pr-mode/shortlists/${empty.id}` }
    : { title: "Create a shortlist", text: "Start a new list for your next brief.", href: "/pr-mode/new-shortlist" };
  const stats: [string, number | string, string][] = [];
  if (data.length) stats.push(["Shortlists", data.length, "/pr-mode/shortlists"]);
  if (rows.length) stats.push(["Creators listed", rows.length, "/pr-mode/shortlists"]);
  if (approved) stats.push(["Approved sharing", approved, "/pr-mode/shortlists"]);
  if (quotes) stats.push(["Total quotes", inr(quotes), "/pr-mode/commission"]);
  return (<>
    <Stats items={stats} />
    <div className="hx-cols hx-split">
      <section className="bz-next hx-top" aria-label="Next step">
        <h2>{next.title}</h2><p>{next.text}</p>
        <Link className="btn btn-primary" href={next.href}>{next.title}</Link>
      </section>
      <div className="hx-main">
        <section className="bz-pipeline" aria-label="Recent shortlists">
          <div className="bz-head"><h2>Recent shortlists</h2>{data.length > 0 && <Link className="btn btn-ghost btn-sm" href="/pr-mode/shortlists">View all</Link>}</div>
          {!data.length ? <EmptyState title="No shortlists yet"><p>Your shortlists will appear here.</p></EmptyState>
            : <div className="bz-grid">{data.slice(0, 4).map((s) => (
              <article key={s.id} className="bz-card">
                <h3>{s.title}</h3>
                <p className="muted small">{agencyText(s)} · {s.rows.length} {s.rows.length === 1 ? "creator" : "creators"}</p>
                <Link className="btn btn-outline" href={`/pr-mode/shortlists/${s.id}`}>Open shortlist</Link>
              </article>
            ))}</div>}
        </section>
      </div>
      <Shortcuts items={shortcuts} className="hx-bottom" />
    </div>
  </>);
}

export default function PrModeHome() {
  return (
    <PrGuard>
      <div className="bz">
        <div className="bz-head"><div><h1>PR home</h1><p className="muted">Your shortlists, creators and commission.</p></div></div>
        <PrHome />
      </div>
    </PrGuard>
  );
}
