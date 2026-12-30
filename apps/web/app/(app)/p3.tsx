import type { ReactNode } from "react";
import "./p3.css";

const paths = {
  creator: <><rect x="2" y="6" width="20" height="14" rx="3" /><path d="m10 10 5 3-5 3zM8 6l2.5-3M14 6l2.5-3" /></>,
  brand: <path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9M3 9l2-4h14l2 4a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9.500 20v-5h5v5" />,
  agency: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.8-3.400 3.400-5 6.500-5s5.700 1.600 6.500 5M16.500 15.200c2.600.2 4.400 1.700 5 4.800" /><circle cx="17.500" cy="9" r="2.800" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.500" /><path d="m3.500 7 8.500 6 8.500-6" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
};
export const Icon = ({ name }: { name: keyof typeof paths }) => <span className={"p3-icon p3-" + name} aria-hidden><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg></span>;

export function P3({ note, children }: { note: string; children: ReactNode }) {
  return (<div className="p3">
    <div className="p3-head"><span className="p3-logo">fus<b>io</b></span><span>{note}</span></div>
    <div className="p3-body">{children}</div>
  </div>);
}
