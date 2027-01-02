"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "../../../../../../lib/api";

/** Where Meta sends the creator back to. */
export default function InstagramCallback() {
  const [state, setState] = useState<{ done?: boolean; failed?: string }>({});
  const sent = useRef(false);
  useEffect(() => {
    // The code works once, so it is sent once.
    if (sent.current) return;
    sent.current = true;
    const query = new URLSearchParams(location.search);
    history.replaceState(history.state, "", location.pathname);
    const code = query.get("code");
    if (!code) return setState({ failed: "Instagram was not connected. You cancelled or nothing was shared." });
    api("creator", "/me/instagram/callback", "POST", { code, state: query.get("state") ?? "" })
      .then(() => setState({ done: true }), (e: Error) => setState({ failed: e.message }));
  }, []);
  return (
    <div className="page page-narrow">
      <header className="page-head"><div><h1>Connect Instagram</h1></div></header>
      {state.done ? <p role="status">Connected. Your numbers are synced from Instagram.</p>
        : state.failed ? <p role="alert">{state.failed}</p>
          : <p role="status">Connecting. This can take a few seconds.</p>}
      {(state.done || state.failed) && <Link className="btn btn-primary" href="/profile">{state.done ? "See your profile" : "Back to profile"}</Link>}
    </div>
  );
}
