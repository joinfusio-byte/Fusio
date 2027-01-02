"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../../lib/api";
import { keepInvite } from "../../../../../lib/role";
import { AuthShell, Icon } from "../../../../../features/auth/shell";

/** Legacy agency invite: an agency or brand invites someone to build one
 *  campaign's shortlist sheet. This is not the approved PR role — that is
 *  requested by creators and toggled in the header (PR mode). Same login either way. */
export default function PrJoin() {
  const [state, setState] = useState<{ done?: string; failed?: string; busy?: boolean }>({});
  // Kept for this tab, so signing in brings the person back to this invite.
  useEffect(() => keepInvite(location.hash.slice(1)), []);
  const join = () => {
    setState({ busy: true });
    api<{ campaignId: string }>("creator", "/pr/accept", "POST", { token: location.hash.slice(1) }).then((r) => { keepInvite(""); setState({ done: r.campaignId }); }, (e: Error) => setState({ failed: e.message }));
  };
  return (<AuthShell promises={false}>
      {state.done ? <><Icon name="check" /><h1>You are in</h1><p className="muted" role="status">You can now build the shortlist sheet for this campaign.</p><Link className="btn btn-primary btn-lg btn-block" href={`/pr/${state.done}`}>Open sheet</Link></> : <>
        <Icon name="mail" />
        <h1>Agency invite</h1>
        <p className="muted">An agency or brand invited you to build a creator shortlist for one campaign. Log in with your Fusio account first, and you will come back here to accept. This invite is separate from the approved PR role.</p>
        {state.failed && <p role="alert" className="alert al-err">{state.failed}</p>}
        <button type="button" className="btn btn-primary btn-lg btn-block" disabled={state.busy} aria-busy={state.busy} onClick={join}>{state.busy ? "Accepting" : "Accept invite"}</button>
        <Link className="btn btn-ghost" href="/login">Log in first</Link>
      </>}
  </AuthShell>);
}
