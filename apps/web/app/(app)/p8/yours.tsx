"use client";
import Link from "next/link";
import { ConfirmDialog } from "@fusio/ui";
import { ShareButton } from "../share";
import { P8Card, day, money, type Tone } from "./card";

export type Own = {
  id: string; prOn?: boolean; title: string; status: string; removed?: boolean; spots: number; waiting: number; filled: number;
  area: string; deadline: string; minPaise: number; maxPaise: number; payType: "paid" | "barter" | "mixed"; barter: string;
  deliverables: string; city: string; visitOn: string | null; postBy: string | null; payWithinDays: number | null;
};
type Props = {
  own: Own[]; business: string; verified?: boolean; canCreate: boolean; canPublish: boolean;
  onCreate: () => void; onEdit: (id: string) => void; onAction: (id: string, action: "publish" | "pause" | "resume" | "close") => void;
};

const states: Record<string, { word: string; note?: string; tone: Tone }> = {
  draft: { word: "Draft", note: "Only your team can see this", tone: "grey" },
  published: { word: "Published", note: "Creators can apply", tone: "green" },
  paused: { word: "Paused", note: "Hidden from creators", tone: "amber" },
  closed: { word: "Closed", tone: "grey" },
};

export function YourCampaigns({ own, business, verified, canCreate, canPublish, onCreate, onEdit, onAction }: Props) {
  if (!own.length) return (
    <div className="p8-empty">
      <h2>No campaigns yet</h2>
      <p>Post your first campaign so creators can apply.</p>
      {canCreate && <button type="button" className="btn btn-primary" onClick={onCreate}>Post your first campaign</button>}
    </div>
  );
  const count = (status: string) => own.filter((c) => c.status === status && !c.removed).length;
  const waiting = own.reduce((sum, c) => sum + c.waiting, 0);
  return (<>
    <ul className="p8-sum" aria-label="Summary">
      <li><b>{count("published")}</b> live</li>
      <li><b>{waiting}</b> waiting for you</li>
      <li><b>{count("draft")}</b> {count("draft") === 1 ? "draft" : "drafts"}</li>
      {count("paused") > 0 && <li><b>{count("paused")}</b> paused</li>}
    </ul>
    <div className="p8-list">{own.map((c) => {
      const state = c.removed ? { word: "Removed by Fusio", tone: "red" as Tone } : states[c.status] ?? states.closed!;
      const barter = c.payType === "barter";
      const open = !c.removed && (c.status === "published" || c.status === "paused");
      return (
        <P8Card key={c.id} status={state} pill={c.removed || c.status === "closed" ? undefined : c.status === "published" ? `Apply by ${day(c.deadline)}` : c.status === "draft" ? "Not live" : "Not open"}
          title={c.title} by={business} area={c.area} verified={verified}
          amount={money(c.payType, c.minPaise / 100, c.maxPaise / 100)} amountLabel={barter ? c.barter : c.payType === "mixed" ? `+ ${c.barter}` : "per creator"}
          facts={[
            ["What to do", c.deliverables || "Not listed", c.visitOn ? `Visit ${day(c.visitOn)}` : undefined],
            ["By when", c.postBy ? `Post by ${day(c.postBy)}` : `Apply by ${day(c.deadline)}`, `${c.spots} ${c.spots === 1 ? "spot" : "spots"}${c.city ? ` \u00b7 ${c.city}` : ""}`],
            ["Payment", barter ? "No cash" : c.payWithinDays == null ? "Not stated" : `Within ${c.payWithinDays} days`, barter ? "Barter" : "After approval"],
          ]}>
          {c.status !== "draft" && <p className="p8-note"><b>{c.waiting}</b> waiting · <b>{c.filled}</b> of <b>{c.spots}</b> spots filled</p>}
          <div className="p8-foot">
            {c.status === "draft" && canPublish && <span className="p8-primary"><ConfirmDialog trigger="Publish" title={`Publish ${c.title}?`} onConfirm={() => onAction(c.id, "publish")}>Creators will be able to see it and apply. A published campaign cannot be edited.</ConfirmDialog></span>}
            {c.status === "draft" && canCreate && <button type="button" className="btn btn-outline" onClick={() => onEdit(c.id)}>Edit</button>}
            {!c.removed && c.status === "paused" && canPublish && <button type="button" className="btn btn-primary" onClick={() => onAction(c.id, "resume")}>Resume</button>}
            {!c.removed && (c.prOn || (canPublish && c.status !== "closed")) && <Link className="btn btn-outline" href={`/agency/pr/${c.id}`}>{c.prOn ? "Invited PR sheet" : "Invite a PR"}</Link>}
            {c.status !== "draft" && <Link className="btn btn-outline" href="/agency/applicants" onClick={() => sessionStorage.setItem("agency-campaign", c.id)}>View applicants</Link>}
            {!c.removed && c.status === "published" && canPublish && <button type="button" className="btn btn-outline" onClick={() => onAction(c.id, "pause")}>Pause</button>}
            {!c.removed && c.status === "published" && <Link className="btn btn-outline" href={`/campaigns/${c.id}`}>View campaign</Link>}
            {!c.removed && c.status === "published" && <ShareButton id={c.id} title={c.title} />}
            {open && canPublish && <span className="p8-danger"><ConfirmDialog trigger="Close" title={`Close ${c.title}?`} onConfirm={() => onAction(c.id, "close")}>No one else can apply. Waiting applications are marked Closed. This cannot be undone.</ConfirmDialog></span>}
          </div>
        </P8Card>
      );
    })}</div>
  </>);
}
