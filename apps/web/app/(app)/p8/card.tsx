import type { ReactNode } from "react";
import "../../../features/business/campaign.css";

export const rupees = (value: number) => `\u20b9${value.toLocaleString("en-IN")}`;
export const day = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }) : "");
export const money = (payType: string, min: number, max: number) =>
  payType === "barter" ? "Barter" : min === max ? rupees(max) : `${rupees(min)}\u2013${max.toLocaleString("en-IN")}`;
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

export type Tone = "green" | "grey" | "amber" | "red";
type Props = {
  as?: "article" | "div";
  label?: string;
  status: { word: string; note?: string; tone: Tone };
  pill?: string;
  title: string;
  by: string;
  area?: string;
  verified?: boolean;
  amount: string;
  amountLabel: string;
  facts: [string, string, string?][];
  children?: ReactNode;
};

/** One card anatomy for the example, the live preview and your campaigns. */
export function P8Card({ as: Tag = "article", label, status, pill, title, by, area, verified, amount, amountLabel, facts, children }: Props) {
  return (
    <Tag className="p8-card" aria-label={label}>
      <div className="p8-top">
        <p className={`p8-status p8-${status.tone}`}><i aria-hidden /><b>{status.word}</b>{status.note && <span>{status.note}</span>}</p>
        {pill && <span className="p8-pill">{pill}</span>}
      </div>
      <div className="p8-main">
        <span className="p8-tile" aria-hidden>{initials(by)}</span>
        <div className="p8-name">
          <h3>{title}</h3>
          <p>{by}{area ? ` \u00b7 ${area}` : ""}{verified && <span className="p8-verified">Verified business</span>}</p>
        </div>
        <p className="p8-money"><b>{amount}</b><span>{amountLabel}</span></p>
      </div>
      <dl className="p8-facts">{facts.map(([key, value, sub]) => <div key={key}><dt>{key}</dt><dd>{value}{sub && <small>{sub}</small>}</dd></div>)}</dl>
      {children}
    </Tag>
  );
}
