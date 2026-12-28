"use client";
import { useState } from "react";
import { ConfirmDialog, EmptyState } from "@fusio/ui";
import { answer, removePost, togglePin, visiblePosts, type Tab } from "../../../../lib/community";
import { campaigns } from "../../../data";
import { usePosts } from "../../communities/store";
import "../../communities/[slug]/community.css";

const c = campaigns[0]!;
const tabs: Tab[] = ["Announcements", "Discussion", "Q&A", "Selected"];

export default function AgencyCommunity() {
  const [posts, setPosts] = usePosts(c.slug, c.agency);
  const [tab, setTab] = useState<Tab>("Announcements");
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const shown = visiblePosts(posts, tab, "selected", []);
  return (
    <div className="room col">
      <h1>Community · {c.title}</h1>
      <div className="tabs" role="group" aria-label="Community sections">{tabs.map((t) => <button key={t} className={t === tab ? "on" : ""} aria-pressed={t === tab} onClick={() => { setTab(t); setText(""); }}>{t}</button>)}</div>
      {(tab === "Announcements" || tab === "Selected") && (
        <form className="card col" style={{ padding: 14 }} onSubmit={(e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body) return;
          setPosts((all) => [{ id: crypto.randomUUID(), tab, author: c.agency, meta: "just now", body, votes: 0, agency: true, replies: [] }, ...all]);
          setText("");
        }}>
          <textarea className="input" rows={2} maxLength={1000} required aria-label={tab === "Selected" ? "Message selected creators" : "New announcement"} placeholder={tab === "Selected" ? "Message selected creators…" : "Write an announcement…"} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-primary btn-sm" style={{ justifySelf: "end" }} disabled={!text.trim()}>Publish</button>
        </form>
      )}
      {shown.map((p) => (
        <article key={p.id} className={`card post col${p.tab === "Announcements" ? " announce" : ""}`}>
          <div className="row"><b>{p.author}</b><span className="badge b-verified">{p.agency ? "Agency" : "Creator"}</span>{p.pinned && <span className="badge b-closing">Pinned</span>}<span className="small muted">{p.meta}</span></div>
          <p style={{ overflowWrap: "anywhere" }}>{p.body}</p>
          {p.replies.map((r, i) => <p key={i} className="small"><b>{r.author}</b> {r.body}</p>)}
          {p.tab === "Q&A" && !p.replies.some((r) => r.agency) && (
            <form className="row" onSubmit={(e) => { e.preventDefault(); setPosts((all) => answer(all, p.id, c.agency, answers[p.id] ?? "")); }}>
              <input className="input" style={{ flex: 1, minWidth: 160 }} required maxLength={500} aria-label={`Answer: ${p.body}`} placeholder="Your answer" value={answers[p.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [p.id]: e.target.value })} />
              <button className="btn btn-primary btn-sm">Answer</button>
            </form>
          )}
          <div className="row">
            {p.tab === "Announcements" && <button className="btn btn-ghost btn-sm" onClick={() => setPosts((all) => togglePin(all, p.id))}>{p.pinned ? "Unpin" : "Pin"}</button>}
            <ConfirmDialog trigger="Remove" title="Remove this post?" onConfirm={() => setPosts((all) => removePost(all, p.id))}>Members will no longer see it.</ConfirmDialog>
          </div>
        </article>
      ))}
      {!shown.length && <EmptyState title="Nothing here yet" />}
      <p className="muted tiny">Demo only: nothing is sent or saved.</p>
    </div>
  );
}
