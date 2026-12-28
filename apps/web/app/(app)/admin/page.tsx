"use client";
import { useState } from "react";

const queue = [["Agency verification", "Loom Studio (sample)", "Verify"], ["Reported post", "Spam link (sample)", "Remove post"]] as const;

export default function Admin() {
  const [done, setDone] = useState<Record<string, string>>({});
  return (<>
    <h1>Admin queue</h1>
    <p className="muted">Demo only: no admin sign-in, and nothing is changed.</p>
    {queue.map(([kind, subject, act]) => <section key={kind} className="card col">
      <h2>{kind}</h2><p>{subject}</p>
      {done[kind] ? <p role="status">{done[kind]} (demo)</p>
        : <div className="row">{[act, "Dismiss"].map((a) => <button key={a} type="button" className="btn btn-outline" onClick={() => setDone({ ...done, [kind]: a === "Dismiss" ? "Dismissed" : "Done" })}>{a}</button>)}</div>}
    </section>)}
  </>);
}
