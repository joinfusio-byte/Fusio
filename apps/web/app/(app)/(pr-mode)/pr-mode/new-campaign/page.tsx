"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { rupeesToPaise } from "../../../../../features/pr-role/api";
import { PrGuard } from "../../../../../features/pr-role/ui";

type Circle = { id: string; slug: string; name: string; members: number; joined: boolean };
const loadCircles = () => api<{ items: Circle[] }>("creator", "/circles").then((r) => r.items);

/** A PR campaign is Circle-only by design: a Circle must be picked, and there
 *  is no public / Discover option anywhere in this form. */
export default function NewPrCampaign() {
  const router = useRouter();
  const { data: circles, error, reload } = useLoad(loadCircles);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const joined = (circles ?? []).filter((c) => c.joined);
  const pickable = joined.length ? joined : circles ?? [];
  return (
    <PrGuard>
      <div className="prr">
        <div className="prr-head">
          <div>
            <h1>Post a Circle campaign</h1>
            <p>Circle only — not on Discover. Only members of the Circle you pick will see it.</p>
          </div>
          <Link className="btn btn-outline" href="/pr-mode/campaigns">View my Circle campaigns</Link>
        </div>
        <p className="prr-note"><b>Circle only — not on Discover</b>PR campaigns are never posted publicly. Pick the one Circle this campaign belongs to; there is no public option.</p>
        {!circles ? <Pending noTitle error={error} retry={reload} /> : !pickable.length ? (
          <section className="card col">
            <h2>Join a Circle first</h2>
            <p>A PR campaign needs a Circle to live in. Join one, then come back and post.</p>
            <Link className="btn btn-primary" href="/circles">Browse Circles</Link>
          </section>
        ) : (
          <form className="card col prr-form" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const text = (n: string) => String(f.get(n) ?? "").trim();
            const circleId = text("circleId");
            if (!circleId) { setFailed("Pick a Circle. PR campaigns are Circle only — not on Discover."); return; }
            setBusy(true); setFailed("");
            api("creator", "/pr-role/campaigns", "POST", {
              title: text("title"),
              description: text("description"),
              area: text("area"),
              niche: text("niche"),
              deadline: text("deadline"),
              budgetPaise: rupeesToPaise(text("budget")) ?? 0,
              // Same field the business campaign form sends; a PR campaign always carries exactly one Circle.
              circleId,
            }).then(() => router.push(`/pr-mode/campaigns?created=${encodeURIComponent(text("title"))}`),
              (x: Error) => { setFailed(x.message); setBusy(false); });
          }}>
            {failed && <p role="alert" className="msg err">{failed}</p>}
            <label>Circle (required)
              <select className="input" name="circleId" required defaultValue="">
                <option value="" disabled>Pick the Circle for this campaign</option>
                {pickable.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.members} {c.members === 1 ? "member" : "members"}{c.joined ? " · you joined" : ""}</option>)}
              </select>
              <small>Circle only — not on Discover, and not public. Only this Circle&apos;s members see the campaign.</small>
            </label>
            <label>Title<input className="input" name="title" required maxLength={120} /></label>
            <label>Description<textarea className="input" name="description" required maxLength={2000} rows={4} placeholder="What creators will make, and for whom" /></label>
            <label>Area<input className="input" name="area" required maxLength={80} placeholder="e.g. Coimbatore" /></label>
            <label>Niche<input className="input" name="niche" required maxLength={60} placeholder="e.g. Food" /></label>
            <label>Deadline<input className="input" name="deadline" type="date" required /></label>
            <label>Budget ₹<input className="input" name="budget" type="number" min="0" step="1" required /></label>
            <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Posting" : "Post in Circle only"}</button>
          </form>
        )}
      </div>
    </PrGuard>
  );
}
