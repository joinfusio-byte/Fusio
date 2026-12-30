"use client";
import Link from "next/link";
import { useState } from "react";
import { Pending } from "../../load";
import { PushToggle } from "../../push-toggle";
import { ago, sentence, target, type Notice } from "../../../../lib/work-status";
import { Empty, Group, send, Shell, Tile, useHub, type Chip } from "../../../../features/work/ui";

const row = (n: Notice, open: (n: Notice) => void) => {
  const [lead, rest] = sentence(n);
  const [href, go] = target(n);
  return (
    <Link key={n.id} href={href} onClick={() => open(n)} className={`p6-notice${n.readAt ? "" : " p6-unread"}`}>
      <Tile name={n.agencyName ?? "Fusio"} />
      <span>{!n.readAt && <span className="sr-only">Unread. </span>}<b>{lead}</b> {rest}</span>
      <span className="p6-when">{!n.readAt && <i aria-hidden />}{n.createdAt ? ago(n.createdAt) : ""}</span>
      <span className="p6-go">{go} →</span>
    </Link>
  );
};

export default function Notifications() {
  const [failed, setFailed] = useState("");
  const { data, error, reload } = useHub();
  if (!data) return <Pending error={error} retry={reload} />;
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
  const chips: Chip[] = [];
  if (fresh.length) chips.push({ to: "new", text: <b>{fresh.length} unread</b> });
  if (fresh[0]?.createdAt) chips.push({ to: "new", text: <span>Latest <b>{ago(fresh[0].createdAt)}</b></span> });
  if (fresh.length && earlier.length) chips.push({ to: "earlier", tone: "grey", text: "Earlier" });

  return (
    <Shell title="Notifications" data={data} chips={chips} answer={fresh.length ? <><b>{fresh.length} new.</b> Tap one to open it.</> : <b>Nothing new.</b>}>
      {failed && <p role="alert" className="msg err">{failed}</p>}
      {!data.notices.length && <Empty icon="bell" title="No notifications yet" line="Quiet for now. Selections, changes and payments will show here." href="/my-campaigns" cta="View my campaigns" />}
      {fresh.length > 0 && <Group id="new" list title="New for you" note={`${fresh.length} unread`} action={<button type="button" className="p6-link" onClick={markAll}>Mark all as read</button>}>{fresh.map((n) => row(n, open))}</Group>}
      {earlier.length > 0 && <Group id="earlier" list title="Earlier">{earlier.map((n) => row(n, open))}</Group>}
      <PushToggle side="creator" />
    </Shell>
  );
}
