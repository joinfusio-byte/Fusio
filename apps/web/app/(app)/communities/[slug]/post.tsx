"use client";
import { useRef, useState } from "react";
import { Icon } from "../../glyph";
import type { Post } from "../../../community-data";

type Props = { post: Post; you: string; blocked: string[]; onChange: (p: Post) => void; onBlock: (name: string) => void };

export function PostCard({ post: p, you, blocked, onChange, onBlock }: Props) {
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [vote, setVote] = useState(0);
  const [helpful, setHelpful] = useState(false);
  const [reported, setReported] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const replies = p.replies.filter((r) => r.agency || !blocked.includes(r.author));
  const answer = p.tab === "Q&A" ? replies.find((r) => r.agency) : undefined;
  const others = replies.filter((r) => r !== answer);
  const report = (who: string) => { setReported(who); dialog.current?.close(); };
  const target = useRef("");
  const ask = (who: string) => { target.current = who; dialog.current?.showModal(); };

  return (
    <article className={`card post${p.tab === "Announcements" ? " announce" : ""}`}>
      <div style={{ display: "flex", gap: 12 }}>
        {!p.agency && <div className="vote">
          <button className={vote === 1 ? "on" : ""} aria-pressed={vote === 1} aria-label="Upvote" onClick={() => setVote(vote === 1 ? 0 : 1)}><Icon name="up" /></button>
          <b>{p.votes + vote}</b>
          <button className={vote === -1 ? "on" : ""} aria-pressed={vote === -1} aria-label="Downvote" onClick={() => setVote(vote === -1 ? 0 : -1)}><Icon name="down" /></button>
        </div>}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="post-head row">
            <span className={`avatar sm ${p.agency ? "av-a" : "av-c"}`} aria-hidden>{p.author[0]}</span><b>{p.author}</b>
            <span className="badge b-verified">{p.agency ? "Agency" : "Creator"}</span>
            {p.pinned && <span className="badge b-closing">Pinned</span>}
            {p.tab === "Q&A" && !answer && <span className="badge b-barter">Awaiting answer</span>}
            <span className="small muted">{p.meta}</span>
          </div>
          <p style={{ margin: "9px 0", overflowWrap: "anywhere" }}>{p.body}</p>
          {answer && <div className="alert al-ok"><Icon name="check" /><span className="small"><b>Agency answer</b>{answer.body}</span></div>}
          <div className="post-actions">
            {p.tab !== "Announcements" && <button aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="community" />{others.length} {others.length === 1 ? "reply" : "replies"}</button>}
            <button className={helpful ? "on" : ""} aria-pressed={helpful} onClick={() => setHelpful(!helpful)}><Icon name="heart" />Helpful</button>
            {p.author !== you && <button onClick={() => ask(p.author)}>Report</button>}
            {p.author !== you && !p.agency && <button onClick={() => onBlock(p.author)}>Block</button>}
          </div>
          {reported && <p role="status" className="small">Report on {reported} noted (demo, not sent).</p>}
          {open && <div className="col">
            {others.map((r, i) => <div key={i} className="list-row small"><div style={{ flex: 1 }}><b>{r.author}</b> {r.body}</div>{r.author !== you && <button className="btn btn-ghost btn-sm" onClick={() => ask(r.author)}>Report</button>}</div>)}
            <form className="row" onSubmit={(e) => { e.preventDefault(); const body = reply.trim(); if (!body) return; onChange({ ...p, replies: [...p.replies, { author: you, body }] }); setReply(""); }}>
              <input className="input" style={{ flex: 1, minWidth: 160 }} aria-label="Write a reply" maxLength={500} value={reply} onChange={(e) => setReply(e.target.value)} />
              <button className="btn btn-soft btn-sm">Reply</button>
            </form>
          </div>}
        </div>
      </div>
      <dialog ref={dialog} className="card col" aria-label="Report content" style={{ margin: "auto", width: "min(22rem, 90vw)" }}>
        <h2>Report content</h2>
        {["Spam", "Harassment", "Shares private contact details"].map((x) => <button key={x} className="btn btn-outline" onClick={() => report(target.current)}>{x}</button>)}
        <button className="btn btn-ghost" autoFocus onClick={() => dialog.current?.close()}>Cancel</button>
      </dialog>
    </article>
  );
}
