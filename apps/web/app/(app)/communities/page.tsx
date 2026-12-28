"use client";
import Link from "next/link";
import { roleFor } from "../../../lib/community";
import { members } from "../../community-data";
import { applications, campaigns } from "../../data";
import { joined } from "./joined";

export default function Communities() {
  return (<>
    <h1>Communities</h1>
    <div className="grid g3">{campaigns.map((c) => {
      const role = roleFor(applications.find((a) => a.c.slug === c.slug)?.status, joined.has(c.slug));
      return (
        <article key={c.slug} className="card col" style={{ padding: 16 }}>
          <div className="row"><span className="avatar sq av-a" aria-hidden>{c.title[0]}</span><h2>{c.title}</h2></div>
          <p className="muted">{c.agency} · {members[c.slug]} members (sample)</p>
          <span className={`badge ${role === "visitor" ? "b-closed" : "b-selected"}`} style={{ justifySelf: "start" }}>{role === "visitor" ? "Not joined" : role === "selected" ? "Selected" : "Joined"}</span>
          <Link className="btn btn-outline" href={`/communities/${c.slug}`}>{role === "visitor" ? "View and join" : "Open community"}</Link>
        </article>
      );
    })}</div>
  </>);
}
