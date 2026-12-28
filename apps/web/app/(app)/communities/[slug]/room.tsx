"use client";
import { useCallback, useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { api, useLoad } from "../../../../lib/api";
import { Pending } from "../../load";
import { Icon } from "../../glyph";
import "./community.css";

type Reply = { id: string; author: string; body: string; accepted: boolean; blockable: boolean };
type Post = { id: string; type: string; body: string; pinned: boolean; author: string; blockable: boolean; score: number; myVote: number; replies: Reply[] };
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
  const inTab = data.posts.filter((p) => p.type === tab);
  // Questions with the most votes come first. Pinned posts stay on top.
  const shown = tab === "question" ? [...inTab].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.score - a.score) : inTab;
  const voteButton = (p: Post, value: 1 | -1, icon: "up" | "down", label: string) => <button type="button" className={p.myVote === value ? "on" : ""} aria-label={label} aria-pressed={p.myVote === value} disabled={role === "reader"} onClick={() => void send(`/posts/${p.id}/vote`, "PUT", { value: p.myVote === value ? 0 : value })}><Icon name={icon} /></button>;
  const blockButton = (path: string, author: string) => <ConfirmDialog trigger="Block" title={`Block ${author}?`} onConfirm={() => void send(path, "POST", undefined, "Blocked.")}>You will not see each other&apos;s posts and replies. They are not told. You can unblock on the Communities page.</ConfirmDialog>;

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
            {p.type === "question" && <div className="row">
              <div className="vote" role="group" aria-label={`Votes: ${p.score}`}>
                {voteButton(p, 1, "up", "Upvote")}
                <b>{p.score}</b>
                {voteButton(p, -1, "down", "Downvote")}
              </div>
            </div>}
            {p.replies.map((r) => <div key={r.id} className={r.accepted ? "small announce" : "small"} style={r.accepted ? { paddingLeft: 10 } : undefined}>
              {r.accepted && <p><b>Accepted answer</b></p>}
              <p><b>{r.author}</b> {r.body}</p>
              {role === "agency" && p.type === "question" && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void send(`/comments/${r.id}`, "PATCH", { accepted: !r.accepted })}>{r.accepted ? "Remove accepted mark" : "Accept answer"}</button>}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => void send(`/comments/${r.id}/report`, "POST", { reason: "Reported from the community" }, "Report sent.")}>Report reply</button>
              {role === "agency" && <ConfirmDialog trigger="Remove reply" title="Remove this reply?" onConfirm={() => void send(`/comments/${r.id}`, "DELETE")}>Everyone in the community stops seeing it.</ConfirmDialog>}
              {r.blockable && blockButton(`/comments/${r.id}/block`, r.author)}
            </div>)}
            {role !== "reader" && <form className="row" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; void send(`/posts/${p.id}/comments`, "POST", { body: String(new FormData(form).get("reply")) }).then(() => form.reset()); }}>
              <input className="input" name="reply" required maxLength={1000} aria-label="Reply" style={{ flex: 1 }} />
              <button className="btn btn-outline btn-sm">Reply</button>
            </form>}
            <div className="row">
              {role === "agency" ? (<>
                {p.type === "announcement" && <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(`/posts/${p.id}`, "PATCH", { pinned: !p.pinned })}>{p.pinned ? "Unpin" : "Pin"}</button>}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(`/posts/${p.id}`, "PATCH", { removed: true }, "Post removed.")}>Remove</button>
              </>) : <button type="button" className="btn btn-ghost btn-sm" onClick={() => send(`/posts/${p.id}/report`, "POST", { reason: "Reported from the community" }, "Report sent.")}>Report</button>}
              {p.blockable && blockButton(`/posts/${p.id}/block`, p.author)}
            </div>
          </article>
        ))}
        {!shown.length && <EmptyState title="Nothing here yet" />}
      </>)}
    </div>
  );
}
