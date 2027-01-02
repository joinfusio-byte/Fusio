"use client";
import Link from "next/link";
import { ClipboardList, CurrencyInr, EmptyState, ListChecks, PageHeader, Plus, Section, Tile, Users, type House } from "@fusio/ui";
import { inr, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { loadShortlists } from "../../../../features/pr-role/api";
import { PrGuard, agencyText } from "../../../../features/pr-role/ui";

const shortcuts: [string, string, string, typeof House][] = [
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
    <section className="card card-tint biz-next" aria-label="Next step">
      <h2>{next.title}</h2><p className="text-2">{next.text}</p>
      <Link className="btn btn-primary" href={next.href}>{next.title}</Link>
    </section>
    {stats.length > 0 && <div className="stats">{stats.map(([label, value, href]) => <Link key={label} className="stat" href={href}><span>{label}</span><b>{value}</b></Link>)}</div>}
    <div className="biz-split">
      <Section id="recent" title="Recent shortlists" action={data.length > 0 && <Link href="/pr-mode/shortlists">View all</Link>}>
        {!data.length ? <EmptyState title="No shortlists yet">Your shortlists will appear here.</EmptyState>
          : <div className="biz-grid">{data.slice(0, 4).map((s) => (
            <article key={s.id} className="card">
              <div className="col tight">
                <h3>{s.title}</h3>
                <p className="muted small">{agencyText(s)} · {s.rows.length} {s.rows.length === 1 ? "creator" : "creators"}</p>
              </div>
              <Link className="btn btn-soft" href={`/pr-mode/shortlists/${s.id}`}>Open shortlist</Link>
            </article>
          ))}</div>}
      </Section>
      <nav className="list" aria-label="Shortcuts">
        <p className="list-title">Shortcuts</p>
        {shortcuts.map(([href, label, hint, Icon]) => (
          <Link key={href} href={href} className="list-row has-tile"><Tile size="sm"><Icon /></Tile><span className="list-main"><b>{label}</b><span>{hint}</span></span></Link>
        ))}
      </nav>
    </div>
  </>);
}

export default function PrModeHome() {
  return (
    <PrGuard>
      <div className="page biz">
        <PageHeader title="PR home" sub="Your shortlists, creators and commission." />
        <PrHome />
      </div>
    </PrGuard>
  );
}
