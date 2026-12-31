"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "./page-skeleton.css";

type Part = "title" | "tabs" | "chips" | "search" | "stats" | "steps" | "hero" | "strip" | "profile" | "cards" | "campaigns" | "rows" | "form" | "split" | "detail";

// Each screen lists its blocks from top to bottom. The first path that matches wins.
const screens: [string, Part[]][] = [
  ["/home", ["title", "search", "chips", "campaigns"]],
  ["/discover", ["title", "search", "chips", "campaigns"]],
  ["/campaigns/", ["detail"]],
  ["/my-campaigns", ["title", "tabs", "chips", "cards"]],
  ["/saved", ["title", "tabs", "chips", "cards"]],
  ["/deliverables", ["title", "tabs", "chips", "cards"]],
  ["/notifications", ["title", "tabs", "rows"]],
  ["/communities/", ["title", "tabs", "rows"]],
  ["/communities", ["title", "cards"]],
  ["/profile/preview", ["title", "profile"]],
  ["/profile/", ["title", "rows"]],
  ["/kit/", ["profile", "rows"]],
  ["/profile", ["tabs", "profile", "split"]],
  ["/brand", ["tabs", "hero", "strip", "cards"]],
  ["/agency/new", ["title", "tabs", "steps", "split"]],
  ["/agency/applicants", ["title", "chips", "cards"]],
  ["/agency/creators/", ["profile", "rows"]],
  ["/agency/community", ["title", "chips", "rows"]],
  ["/agency/deliverables", ["title", "cards"]],
  ["/agency/notifications", ["title", "rows"]],
  ["/agency/team", ["form", "rows"]],
  ["/agency", ["title", "chips", "stats", "cards"]],
  ["/admin/lists", ["title", "tabs", "search", "rows"]],
  ["/admin/options", ["form", "rows"]],
  ["/admin", ["tabs", "stats", "rows"]],
];

const times = (n: number) => Array.from({ length: n }, (_, i) => i);
const Bar = ({ h = 12, w = "100%" }: { h?: number; w?: string }) => <div className="skel" style={{ height: h, width: w }} />;
const Card = ({ cover }: { cover?: boolean }) => <div className="sk-card">{cover && <Bar h={132} />}<Bar h={16} w="65%" /><Bar w="90%" /><Bar w="45%" /><Bar h={48} /></div>;
const Form = () => <div className="sk-card">{times(4).map((i) => <div key={i} className="sk-field"><Bar w="30%" /><Bar h={48} /></div>)}</div>;

function Block({ part }: { part: Part }) {
  switch (part) {
    case "title": return <div className="sk-col"><Bar h={28} w="55%" /><Bar w="80%" /></div>;
    case "tabs": return <Bar h={52} />;
    case "chips": return <div className="sk-line">{times(3).map((i) => <Bar key={i} h={40} w="96px" />)}</div>;
    case "search": return <Bar h={48} />;
    case "steps": return <Bar h={64} />;
    case "stats": return <div className="sk-three">{times(3).map((i) => <Bar key={i} h={88} />)}</div>;
    case "hero": return <div className="sk-two"><div className="sk-col"><Bar h={30} w="90%" /><Bar h={30} w="60%" /><Bar w="80%" /><Bar h={48} w="70%" /></div><Card /></div>;
    case "strip": return <Bar h={96} />;
    case "profile": return <div className="sk-card sk-person"><div className="skel sk-avatar" /><div className="sk-col"><Bar h={20} w="50%" /><Bar w="75%" /><Bar h={8} /></div></div>;
    case "cards": return <div className="sk-two">{times(2).map((i) => <Card key={i} />)}</div>;
    case "campaigns": return <div className="sk-grid">{times(3).map((i) => <Card key={i} cover />)}</div>;
    case "rows": return <div className="sk-col">{times(4).map((i) => <div key={i} className="sk-card sk-person"><div className="skel sk-dot" /><div className="sk-col"><Bar w="60%" /><Bar w="85%" /></div></div>)}</div>;
    case "form": return <Form />;
    case "split": return <div className="sk-split"><div className="sk-col"><Form /><Form /></div><div className="sk-side"><Card /></div></div>;
    case "detail": return <div className="sk-split"><div className="sk-col"><Bar h={200} /><Bar h={28} w="70%" /><Bar w="45%" /><Card /><Card /></div><div className="sk-side"><Card /></div></div>;
  }
}

/** Loading placeholder in the shape of the screen that is coming. Screens that already show a heading pass noTitle. */
export function PageSkeleton({ noTitle }: { noTitle?: boolean }) {
  const path = usePathname();
  const [yours, setYours] = useState(false);
  useEffect(() => setYours(location.hash === "#yours"), [path]);
  // Sign-in screens: a card-shaped skeleton in place of the form, never a blank page.
  if (/^\/(admin\/login|login|signup|forgot|reset|welcome|join|pr\/join)$/.test(path)) return (
    <div className="sk-auth" role="status" aria-label="Loading">
      <div className="sk-col sk-auth-card" aria-hidden>
        <Bar h={28} w="55%" /><Bar w="80%" /><Bar h={48} />
        {(path === "/signup" || path === "/login") && <div className="sk-line">{times(3).map((i) => <Bar key={i} h={44} w="96px" />)}</div>}
        <Form /><Bar h={52} />
      </div>
    </div>
  );
  const found = screens.find(([p]) => path.startsWith(p))?.[1] ?? ["title", "cards"];
  const parts: Part[] = path === "/agency/new" && yours ? ["title", "tabs", "chips", "cards"] : found;
  return (
    <div role="status" aria-label="Loading" className="sk">
      <div className="sk-col sk-page" aria-hidden>{parts.filter((p) => !(noTitle && p === "title")).map((p) => <Block key={p} part={p} />)}</div>
    </div>
  );
}
