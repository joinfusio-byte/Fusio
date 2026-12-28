"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "../../../lib/api";

export default function Join() {
  const [state, setState] = useState<{ done?: boolean; failed?: string; busy?: boolean }>({});
  const join = () => {
    setState({ busy: true });
    api("agency", "/invites/accept", "POST", { token: location.hash.slice(1) }).then(() => setState({ done: true }), (e: Error) => setState({ failed: e.message }));
  };
  return (
    <div className="card col">
      <h1>Join an agency</h1>
      {state.done ? <><p role="status">You have joined.</p><Link className="btn btn-primary" href="/agency/team">See the team</Link></> : <>
        <p className="muted">Sign in first. If you had to sign in, open the invite link again.</p>
        <button type="button" className="btn btn-primary" disabled={state.busy} onClick={join}>Accept invite</button>
      </>}
      {state.failed && <p role="alert" className="msg err">{state.failed}</p>}
    </div>
  );
}
