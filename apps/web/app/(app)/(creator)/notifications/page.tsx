"use client";
import Link from "next/link";
import { useState } from "react";
import { Alert, ButtonLink, EmptyState } from "@fusio/ui";
import { Pending } from "../../load";
import { PushToggle } from "../../push-toggle";
import { ago, sentence, target, type Notice } from "../../../../lib/work-status";
import { Group, Logo, send, useHub, WorkPage, WorkSkeleton } from "../../../../features/work/ui";

const row = (n: Notice, open: (n: Notice) => void) => {
  const [lead, rest] = sentence(n);
  const [href, go] = target(n);
  return (
    <Link key={n.id} href={href} onClick={() => open(n)} className={`list-row wk-notice${n.readAt ? "" : " wk-unread"}`}>
      <Logo name={n.agencyName ?? "Fusio"} />
      <span className="list-main">
        {!n.readAt && <span className="sr-only">Unread. </span>}
        <b>{lead}</b><span>{rest}</span><span className="wk-go">{go}</span>
      </span>
      <span className="list-end">{n.createdAt ? ago(n.createdAt) : ""}{!n.readAt && <i className="wk-dot" aria-hidden />}</span>
    </Link>
  );
};

export default function Notifications() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useHub();
  if (!data) return error ? <Pending error={error} retry={reload} /> : <WorkSkeleton title="Notifications" />;
  const fresh = data.notices.filter((n) => !n.readAt);
  const earlier = data.notices.filter((n) => n.readAt);
  const markAll = () => {
    setFailed("");
    send("/me/notifications/read", "POST").then(() => { dispatchEvent(new Event("notices-read")); return reload(); }, (x: Error) => setFailed(x.message));
  };
  // Opening one marks it read. If that fails it simply stays unread.
  const open = (n: Notice) => {
    if (!n.readAt) void send(`/me/notifications/${n.id}/read`, "POST").then(() => dispatchEvent(new Event("notices-read")), () => {});
  };
  const answer = fresh.length ? `${fresh.length} new. Tap one to open it.` : "Nothing new.";

  return (
    <WorkPage title="Notifications" data={data} answer={answer}>
      {failed && <Alert tone="danger" title={failed} />}
      {!data.notices.length && <EmptyState title="No notifications yet" action={<ButtonLink href="/home">Browse campaigns</ButtonLink>}>Selections, changes and payments will show here.</EmptyState>}
      {fresh.length > 0 && <Group id="new" list title="New for you" note={`${fresh.length} unread`} action={<button type="button" className="btn btn-ghost btn-sm" onClick={markAll}>Mark all as read</button>}>{fresh.map((n) => row(n, open))}</Group>}
      {earlier.length > 0 && <Group id="earlier" list title="Earlier">{earlier.map((n) => row(n, open))}</Group>}
      <PushToggle side="creator" />
    </WorkPage>
  );
}
