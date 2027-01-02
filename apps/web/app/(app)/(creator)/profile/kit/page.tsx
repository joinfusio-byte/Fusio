"use client";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog, PageHeader } from "@fusio/ui";
import { api, useLoad } from "../../../../../lib/api";
import { Pending } from "../../../load";
import { NeedsProfile } from "../tools";
import "../../../../../features/profile/profile.css";

const load = () => api<{ code: string | null }>("creator", "/me/kit").catch((e: Error & { code?: string }) => {
  if (e.code === "PROFILE_REQUIRED") return { code: null, needsProfile: true };
  throw e;
});

export default function Kit() {
  const { data, error, reload } = useLoad(load);
  const [note, setNote] = useState<{ ok: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  if (!data) return <Pending error={error} retry={reload} />;
  if ("needsProfile" in data) return <NeedsProfile title="Media kit" />;
  const url = data.code ? `${location.origin}/kit/${data.code}` : "";
  const run = (path: string, method: string, done: string) => {
    setBusy(true);
    setNote(undefined);
    void api("creator", path, method).then(() => setNote({ ok: true, text: done }), (e: Error) => setNote({ ok: false, text: e.message }))
      .then(reload).finally(() => setBusy(false));
  };
  const copy = () => navigator.clipboard.writeText(url).then(() => setNote({ ok: true, text: "Link copied." }), () => setNote({ ok: false, text: "Select the link above and copy it." }));
  // Phones have their own share menu. Elsewhere the link is copied.
  const share = () => (typeof navigator.share === "function" ? navigator.share({ title: "My media kit", url }).catch(() => {}) : copy());
  return (
    <div className="page">
      <PageHeader title="Media kit" sub={url ? "On. Anyone with the link can see it." : "Off. No one can see it."}><Link className="link" href="/profile">Back to profile</Link></PageHeader>
      <div className="g2">
        <section className="card col">
          <h2>What it shows</h2>
          <p>Your name, photo, niche, area, followers, lowest rate, portfolio links and Work Passport summary. Your phone number is never added.</p>
          {url && <Link className="btn btn-secondary" href={`/kit/${data.code}`}>View media kit</Link>}
        </section>
        <section className="card col">
          <h2>Share it</h2>
          {url ? <>
            <label>Your link<input className="input" readOnly value={url} onFocus={(e) => e.target.select()} /></label>
            <div className="col tight">
              <button type="button" className="btn btn-primary" onClick={() => void share()}>Share media kit</button>
              <button type="button" className="btn btn-secondary" onClick={() => void copy()}>Copy link</button>
            </div>
            <ConfirmDialog trigger="Make a new link" title="Make a new link?" onConfirm={() => run("/me/kit/new", "POST", "New link made. The old one no longer works.")}>The old link stops working at once.</ConfirmDialog>
            <ConfirmDialog trigger="Turn off media kit" title="Turn your media kit off?" onConfirm={() => run("/me/kit", "DELETE", "Media kit is off.")}>The link stops working at once. Turning it on again makes a new link.</ConfirmDialog>
          </> : <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run("/me/kit", "POST", "Media kit is on.")}>Turn on media kit</button>}
        </section>
      </div>
      {!url && <section className="card card-line col tl-sample" aria-label="Sample media kit">
        <p>Sample of the page brands would see</p>
        <div className="tl-sample-id"><i aria-hidden /><span><b>Your name</b><small>Your niche · Your area</small></span></div>
        <ul><li>Followers</li><li>Lowest rate</li><li>Portfolio links</li><li>Work Passport</li></ul>
      </section>}
      {note && <p role={note.ok ? "status" : "alert"} className={note.ok ? "small" : "err"}>{note.text}</p>}
    </div>
  );
}
