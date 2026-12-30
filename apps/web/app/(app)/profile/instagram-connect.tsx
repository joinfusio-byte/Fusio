"use client";
import { useState } from "react";
import { ConfirmDialog } from "@fusio/ui";
import { api, useLoad } from "../../../lib/api";

type Status = { available: boolean; connection: null | { username: string; followers: number; avgViews: number | null; engagementRate: number | null; syncedAt: string; needsReconnect: boolean } };
const load = () => api<Status>("creator", "/me/instagram");
const count = (n: number | null) => (n === null ? "No data" : n.toLocaleString("en-IN"));
const TRUST = "Official Meta login. Fusio never sees your password.";

export function InstagramConnection({ hasProfile }: { hasProfile: boolean }) {
  const { data, error, reload } = useLoad(load);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const link = data?.connection;
  const run = (work: () => Promise<unknown>) => {
    setBusy(true); setFailed("");
    work().catch((e: Error) => { setFailed(e.message); setBusy(false); void reload(); });
  };
  const connect = () => run(async () => location.assign((await api<{ url: string }>("creator", "/me/instagram/start", "POST")).url));
  // The whole page reloads, so the form and preview show the new figures too.
  const sync = () => run(async () => { await api("creator", "/me/instagram/sync", "POST"); location.reload(); });
  const disconnect = () => run(async () => { await api("creator", "/me/instagram", "DELETE"); location.reload(); });
  return (
    <section className="card col" aria-label="Instagram connection">
      <h2>{link ? `Instagram: @${link.username}` : "Connect Instagram"}</h2>
      {!data ? (error ? <><p role="alert">{error}</p><button type="button" className="btn btn-outline" onClick={() => void reload()}>Try again</button></> : <p className="muted">Loading</p>) : link ? <>
        <p role="status"><b>Synced from Instagram.</b> Last synced {new Date(link.syncedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}.</p>
        <dl className="p7-stats">
          <div><dt>Followers</dt><dd>{count(link.followers)}</dd></div>
          <div><dt>Avg reel views</dt><dd>{count(link.avgViews)}</dd></div>
          <div><dt>Engagement</dt><dd>{link.engagementRate === null ? "No data" : `${link.engagementRate}%`}</dd></div>
        </dl>
        <p className="muted small">Views: your last 12 reels or fewer. Engagement: likes and comments on recent posts, divided by followers. Your media kit uses these.</p>
        {link.needsReconnect && <p role="alert" className="msg err">Instagram access has ended. Connect again to update these numbers.</p>}
        {data.available && (link.needsReconnect
          ? <button type="button" className="btn btn-primary" disabled={busy} onClick={connect}>Connect again</button>
          : <button type="button" className="btn btn-primary" disabled={busy} onClick={sync}>{busy ? "Please wait" : "Sync now"}</button>)}
        <ConfirmDialog trigger="Disconnect" title="Disconnect Instagram?" onConfirm={disconnect}>Fusio deletes its saved access. Your last numbers stay on your profile, marked Self-reported.</ConfirmDialog>
      </> : <>
        <p>Show brands your real followers, reel views and engagement, filled in for you.</p>
        {data.available ? <>
          <p className="muted small">You need an Instagram Business or Creator account. Meta may also ask you to pick a business portfolio.</p>
          {hasProfile
            ? <button type="button" className="btn btn-primary" disabled={busy} onClick={connect}>{busy ? "Please wait" : "Connect Instagram"}</button>
            : <p role="status">Save your profile first, then connect.</p>}
        </> : <p role="status"><b>Not switched on yet.</b> Your numbers are Self-reported until then.</p>}
      </>}
      {failed && <p role="alert" className="msg err">{failed}</p>}
      <p className="muted small">{TRUST}</p>
    </section>
  );
}
