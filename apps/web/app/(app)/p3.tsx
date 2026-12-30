import type { ReactNode } from "react";
import "./p3.css";

export function P3({ note, children }: { note: string; children: ReactNode }) {
  return (<div className="p3">
    <div className="p3-head"><span className="p3-logo">fus<b>io</b></span><span>{note}</span></div>
    <div className="p3-body">{children}</div>
  </div>);
}
