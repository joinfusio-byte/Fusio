"use client";

export default function ErrorState({ reset }: { reset: () => void }) {
  return <div className="col">
    <div className="alert al-err" role="alert"><div><b>This page did not load</b>Check your connection and try again.</div></div>
    <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
    <a className="btn btn-outline" href="/home">Go to Home</a>
  </div>;
}
