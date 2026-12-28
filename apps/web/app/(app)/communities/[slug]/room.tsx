"use client";
import { useState } from "react";
import { EmptyState } from "@fusio/ui";
import { canPost, roleFor, tabsFor, visiblePosts, type Tab } from "../../../../lib/community";
import { members, type Post } from "../../../community-data";
import { applications, type Campaign } from "../../../data";
import { joined } from "../joined";
import { usePosts } from "../store";
import { PostCard } from "./post";
import "./community.css";

const YOU = "Priya (sample)";

export function Room({ c }: { c: Campaign }) {
  const [isJoined, setJoined] = useState(() => joined.has(c.slug));
  const [posts, setPosts] = usePosts(c.slug, c.agency);
  const [tab, setTab] = useState<Tab>("Discussion");
  const [text, setText] = useState("");
  const [blocked, setBlocked] = useState<string[]>([]);
  const role = roleFor(applications.find((a) => a.c.slug === c.slug)?.status, isJoined);
  const shown = visiblePosts(posts, tab, role, blocked);
  const update = (p: Post) => setPosts((all) => all.map((x) => (x.id === p.id ? p : x)));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !canPost(role, tab)) return;
    setPosts((all) => [{ id: crypto.randomUUID(), tab, author: YOU, meta: "just now", body, votes: 0, replies: [] }, ...all]);
    setText("");
  };

  return (
    <div className="room col">
      <header className="card" style={{ padding: 16 }}>
        <div className="row">
          <span className="avatar sq av-a" aria-hidden>{c.title[0]}</span>
          <div style={{ flex: 1, minWidth: 180 }}><h1>{c.title}</h1><p className="muted small">{c.agency} · {members[c.slug]} members (sample)</p></div>
          {role !== "visitor" && <span className="badge b-selected">{role === "selected" ? "Selected" : "Joined"}</span>}
        </div>
        {role !== "visitor" && <div className="tabs" role="group" aria-label="Community sections">{tabsFor(role).map((t) => <button key={t} className={t === tab ? "on" : ""} aria-pressed={t === tab} onClick={() => { setTab(t); setText(""); }}>{t}</button>)}</div>}
      </header>

      {role === "visitor" ? (
        <div className="card empty">
          <h2>Join to see this community</h2>
          <p>Announcements, discussion and Q&amp;A are for members. You are never added just by commenting.</p>
          <button className="btn btn-primary" onClick={() => { joined.add(c.slug); setJoined(true); }}>Join campaign community</button>
        </div>
      ) : (<>
        {role === "member" && <p className="muted small">A private area opens if the agency selects you.</p>}
        {tab === "Selected" && <p className="muted small">Visible only to selected creators and the agency.</p>}
        {canPost(role, tab) ? (
          <form className="card col" style={{ padding: 14 }} onSubmit={submit}>
            <textarea className="input" rows={2} maxLength={1000} required aria-label={tab === "Q&A" ? "Ask a question" : "Write a post"} placeholder={tab === "Q&A" ? "Ask the agency a question…" : "Share your thoughts with this community…"} value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn btn-primary btn-sm" style={{ justifySelf: "end" }} disabled={!text.trim()}>{tab === "Q&A" ? "Ask" : "Post"}</button>
          </form>
        ) : <p className="muted small">Only the agency posts announcements. Ask questions in Q&amp;A.</p>}
        {blocked.length > 0 && <p role="status" className="row small">Blocked: {blocked.join(", ")} <button className="btn btn-ghost btn-sm" onClick={() => setBlocked([])}>Unblock all</button></p>}
        {shown.map((p) => <PostCard key={p.id} post={p} you={YOU} onChange={update} onBlock={(name) => setBlocked((b) => [...b, name])} blocked={blocked} />)}
        {!shown.length && <EmptyState title="Nothing here yet" />}
      </>)}
      <p className="muted tiny">Demo only: posts, votes and reports are not sent or saved.</p>
    </div>
  );
}
