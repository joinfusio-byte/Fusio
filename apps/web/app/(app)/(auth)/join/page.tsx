"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../../lib/api";
import { AuthShell, Icon } from "../../../../features/auth/shell";

export default function Join() {
  const [state, setState] = useState<{ done?: boolean; failed?: string; busy?: boolean }>({});
  const join = () => {
    setState({ busy: true });
    api("agency", "/invites/accept", "POST", { token: location.hash.slice(1) }).then(() => setState({ done: true }), (e: Error) => setState({ failed: e.message }));
  };
  return (<AuthShell promises={false}>
      {state.done ? <><Icon name="check" /><h1>You have joined</h1><p className="muted" role="status">You are now part of the agency team. Campaigns, drafts and creator applications are shared with your team.</p><Link className="btn btn-primary btn-lg btn-block" href="/agency/team">See the team</Link></> : <>
        <Icon name="mail" />
        <h1>Join an agency</h1>
        <p className="muted">You have been invited to join an agency team on Fusio. Log in first. If you had to log in, open the invite link again.</p>
        {state.failed && <p role="alert" className="alert al-err">{state.failed}</p>}
        <button type="button" className="btn btn-primary btn-lg btn-block" disabled={state.busy} aria-busy={state.busy} onClick={join}>{state.busy ? "Accepting" : "Accept invite"}</button>
      </>}
  </AuthShell>);
}
