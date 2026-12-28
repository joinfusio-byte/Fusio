"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "../glyph";

const items = [["You were selected for Salon Makeover Series", "/deliverables"], ["Weekend Fashion Edit is marked as paid", "/my-campaigns"]] as const;

export default function Notifications() {
  const [read, setRead] = useState(false);
  return (<>
    <h1>Notifications</h1>
    <button type="button" className="btn btn-outline" onClick={() => setRead(true)}>Mark all as read</button>
    {items.map(([text, href]) => <Link key={text} href={href} className={`notif${read ? "" : " unread"}`}><span className="ic av-a"><Icon name="check" /></span><span style={{ flex: 1 }}>{text}</span>{!read && <span className="badge b-applied">New</span>}</Link>)}
  </>);
}
