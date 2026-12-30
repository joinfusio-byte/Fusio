"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../../lib/api";
import { keepInvite } from "../../../../../lib/role";
import { AuthShell, Icon } from "../../../../../features/auth/shell";

export default function PrJoin() {
  const [state, setState] = useState<{ done?: string; failed?: string; busy?: boolean }>({});
  // Kept for this tab, so signing in brings the person back to this invite.
  useEffect(() => keepInvite(location.hash.slice(1)), []);
  const join = () => {
    setState({ busy: true });
    api<{ campaignId: string }>("creator", "/pr/accept", "POST", { token: location.hash.slice(1) }).then((r) => { keepInvite(""); setState({ done: r.campaignId }); }, (e: Error) => setState({ failed: e.message }));
  };
  return (<AuthShell promises={false}>
      {state.done ? <><Icon name="check" /><h1>You are in</h1><p className="fa-sub" role="status">You can now build the shortlist for this campaign.</p><Link className="fa-button" href={`/pr/${state.done}`}>Open sheet</Link></> : <>
        <Icon name="mail" />
        <h1>Work as PR on a campaign</h1>
        <p className="fa-sub">Sign in with a Google account that is not already a creator or agency on Fusio. Sign in first, and you will come back here to accept. Do not pick Creator or Agency.</p>
        {state.failed && <p role="alert" className="msg err">{state.failed}</p>}
        <button type="button" className="fa-button" disabled={state.busy} aria-busy={state.busy} onClick={join}>{state.busy ? "Accepting" : "Accept invite"}</button>
        <Link href="/login">Sign in first</Link>
      </>}
  </AuthShell>);
}
