"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, ButtonLink, DateField, EmptyState, NumberField, PageHeader, Select, Textarea } from "@fusio/ui";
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
  const [deadline, setDeadline] = useState("");
  const joined = (circles ?? []).filter((c) => c.joined);
  const pickable = joined.length ? joined : circles ?? [];
  return (
    <PrGuard>
      <div className="page page-narrow">
        <PageHeader title="Post a Circle campaign" sub="Circle only - not on Discover. Only members of the Circle you pick will see it."
          actions={<ButtonLink href="/pr-mode/campaigns" variant="secondary" size="sm">My campaigns</ButtonLink>} />
        <Alert title="Circle only - not on Discover">PR campaigns are never posted publicly. Pick the one Circle this campaign belongs to; there is no public option.</Alert>
        {!circles ? <Pending noTitle error={error} retry={reload} /> : !pickable.length ? (
          <EmptyState title="Join a Circle first" action={<ButtonLink href="/circles">Browse Circles</ButtonLink>}>A PR campaign needs a Circle to live in. Join one, then come back and post.</EmptyState>
        ) : (
          <form className="card" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const text = (n: string) => String(f.get(n) ?? "").trim();
            const circleId = text("circleId");
            if (!circleId) { setFailed("Pick a Circle. PR campaigns are Circle only - not on Discover."); return; }
            setBusy(true); setFailed("");
            api("creator", "/pr-role/campaigns", "POST", {
              title: text("title"),
              description: text("description"),
              area: text("area"),
              niche: text("niche"),
              deadline,
              budgetPaise: rupeesToPaise(text("budget")) ?? 0,
              // Same field the business campaign form sends; a PR campaign always carries exactly one Circle.
              circleId,
            }).then(() => router.push(`/pr-mode/campaigns?created=${encodeURIComponent(text("title"))}`),
              (x: Error) => { setFailed(x.message); setBusy(false); });
          }}>
            {failed && <Alert tone="danger" title={failed} />}
            <div className="col tight">
              <Select label="Circle (required)" name="circleId" defaultValue="" placeholder="Pick the Circle for this campaign"
                options={pickable.map((c): [string, string] => [c.id, `${c.name} · ${c.members} ${c.members === 1 ? "member" : "members"}${c.joined ? " · you joined" : ""}`])} />
              <p className="hint">Only this Circle&apos;s members see the campaign.</p>
            </div>
            <label className="field"><span className="label">Title</span><input className="input" name="title" required maxLength={120} /></label>
            <Textarea label="Description" name="description" required maxLength={2000} rows={4} placeholder="What creators will make, and for whom" />
            <label className="field"><span className="label">Area</span><input className="input" name="area" required maxLength={80} placeholder="e.g. Coimbatore" /></label>
            <label className="field"><span className="label">Niche</span><input className="input" name="niche" required maxLength={60} placeholder="e.g. Food" /></label>
            <DateField label="Deadline" required value={deadline} onChange={setDeadline} />
            <label className="field"><span className="label">Budget (₹)</span><NumberField name="budget" min={0} required /></label>
            <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>{busy ? "Posting" : "Post in Circle only"}</button>
          </form>
        )}
      </div>
    </PrGuard>
  );
}
