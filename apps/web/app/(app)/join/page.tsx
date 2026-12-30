"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../lib/api";
import { Icon, P3 } from "../p3";

export default function Join() {
  const [state, setState] = useState<{ done?: boolean; failed?: string; busy?: boolean }>({});
  const join = () => {
    setState({ busy: true });
    api("agency", "/invites/accept", "POST", { token: location.hash.slice(1) }).then(() => setState({ done: true }), (e: Error) => setState({ failed: e.message }));
  };
  return (<P3 note="Team invite">
    <div className="p3-box p3-join">
      {state.done ? <><Icon name="check" /><h1>You have joined.</h1><p className="p3-sub" role="status">You are now part of the agency team. Campaigns, drafts and creator applications are shared with your team.</p><Link className="p3-btn" href="/agency/team">See the team</Link></> : <>
        <Icon name="mail" />
        <h1>Join an agency</h1>
        <p className="p3-sub">You have been invited to join an agency team on Fusio. Sign in first. If you had to sign in, open the invite link again.</p>
        {state.failed && <p role="alert" className="msg err">{state.failed}</p>}
        <button type="button" className="p3-btn" disabled={state.busy} aria-busy={state.busy} onClick={join}>{state.busy ? "Accepting" : "Accept invite"}</button>
      </>}
    </div>
  </P3>);
}
