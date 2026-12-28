"use client";
import { useCallback, useState } from "react";
import { EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import "./community.css";

type Post = { id: string; type: string; body: string; pinned: boolean; author: string; replies: { author: string; body: string }[] };
type Data = { title: string; agencyName: string; role: "visitor" | "member" | "selected" | "agency" | "reader"; posts: Post[] };
const TABS = [["discussion", "Discussion"], ["announcement", "Announcements"], ["question", "Q&A"], ["selected", "Selected"]] as const;

/** One campaign community, for creators and for the agency. */
export function Room({ campaignId, side }: { campaignId: string; side: "creator" | "agency" }) {
  const load = useCallback(() => api<Data>(side, `/campaigns/${campaignId}/community`), [side, campaignId]);
  const { data, error, reload } = useLoad(load);
  const [tab, setTab] = useState<string>("discussion");
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  if (!data) return <Pending error={error} retry={reload} />;
  const { role } = data;
  const send = (path: string, method: string, body?: object, done = "") => {
    setNote("");
    return api(side, path, method, body).then(() => { setNote(done); return reload(); }, (e: Error) => setNote(e.message));
  };
  const tabs = TABS.filter(([key]) => key !== "selected" || role !== "member");
  const canPost = role !== "reader" && (tab !== "announcement" || role === "agency");
  const shown = data.posts.filter((p) => p.type === tab);

  return (
    <div className="room col">
      <header className="card col" style={{ padding: 16 }}>
        <h1>{data.title}</h1><p className="muted small">{data.agencyName}</p>
        {role !== "visitor" && <div className="tabs" role="group" aria-label="Community sections">{tabs.map(([key, label]) => <button key={key} className={key === tab ? "on" : ""} aria-pressed={key === tab} onClick={() => { setTab(key); setText(""); }}>{label}</button>)}</div>}
      </header>
      {note && <p role="status">{note}</p>}
      {role === "visitor" ? (
        <div className="card empty">
          <h2>Join to see this community</h2>
          <p>Announcements, discussion and Q&amp;A are for members.</p>
          <button className="btn btn-primary" onClick={() => send(`/campaigns/${campaignId}/join`, "POST")}>Join campaign community</button>
        </div>
      ) : (<>
        {canPost && <form className="card col" style={{ padding: 14 }} onSubmit={(e) => { e.preventDefault(); void send(`/campaigns/${campaignId}/posts`, "POST", { type: tab, body: text }).then(() => setText("")); }}>
          <textarea className="input" rows={2} maxLength={1000} required aria-label="Write a post" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-primary btn-sm" style={{ justifySelf: "end" }} disabled={!text.trim()}>Post</button>
        </form>}
        {shown.map((p) => (
          <article key={p.id} className="card col" style={{ padding: 14, overflowWrap: "anywhere" }}>
            <p className="muted small">{p.author}{p.pinned && " · Pinned"}</p>
            <p>{p.body}</p>
            {p.replies.map((r, i) => <p key={i} className="small"><b>{r.author}</b> {r.body}</p>)}
            {role !== "reader" && <form className="row" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; void send(`/posts/${p.id}/comments`, "POST", { body: String(new FormData(form).get("reply")) }).then(() => form.reset()); }}>
              <input className="input" name="reply" required maxLength={1000} aria-label="Reply" style={{ flex: 1 }} />
              <button className="btn btn-outline btn-sm">Reply</button>
            </form>}
            <div className="row">
              {role === "agency" ? (<>
                {p.type === "announcement" && <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(`/posts/${p.id}`, "PATCH", { pinned: !p.pinned })}>{p.pinned ? "Unpin" : "Pin"}</button>}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(`/posts/${p.id}`, "PATCH", { removed: true }, "Post removed.")}>Remove</button>
              </>) : <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(`/posts/${p.id}/report`, "POST", { reason: "Reported from the community" }, "Report sent.")}>Report</button>}
            </div>
          </article>
        ))}
        {!shown.length && <EmptyState title="Nothing here yet" />}
      </>)}
    </div>
  );
}
