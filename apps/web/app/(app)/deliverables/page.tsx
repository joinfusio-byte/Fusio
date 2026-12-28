"use client";
import { useState } from "react";

export default function Deliverables() {
  const [sent, setSent] = useState(false);
  return (<>
    <h1>Deliverables</h1>
    <form className="card col" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <h2>Salon Makeover Series</h2>
      <span className={`badge ${sent ? "b-applied" : "b-closing"}`}>{sent ? "Waiting for review" : "Not submitted"}</span>
      <label>Content link<input className="input" type="url" pattern="https://.*" placeholder="https://" required disabled={sent} /></label>
      <button className="btn btn-primary" disabled={sent}>Submit link</button>
      {sent && <p role="status">Demo only: nothing was sent.</p>}
    </form>
  </>);
}
