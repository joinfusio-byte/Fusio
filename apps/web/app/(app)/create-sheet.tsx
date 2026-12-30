"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./glyph";
import { useGuest } from "./load";
import { ThemeChoice } from "./theme-choice";
import "./soft.css";

type Action = readonly [href: string, label: string, hint: string];
const creator: Action[] = [["/discover", "Find a campaign", "See what is open now"], ["/my-campaigns", "Check my applications", "Status and next step"], ["/deliverables", "Send my content", "For campaigns you were picked for"], ["/saved", "Saved campaigns", "Come back to these"], ["/circles", "Join a circle", "City and interest communities"], ["/communities", "Join the conversation", "Campaign communities"]];
const guestActions: Action[] = [["/discover", "Find a campaign", "Look around without signing in"], ["/signup?as=creator", "Join as a creator", "Apply to campaigns"], ["/circles", "Look at circles", "City and interest communities"], ["/brand", "I am a business", "Post a campaign"]];
const agencyActions: Action[] = [["/agency/new", "Post a campaign", "Save a draft, then publish"], ["/agency/applicants", "Review applicants", "Shortlist and choose"], ["/agency/deliverables", "Check content", "Approve and mark paid"], ["/agency/new#yours", "Your campaigns", "Pause, share or close"], ["/agency/team", "Team", "People who can help"]];

/** The centre button of the phone bar and its "What do you want to do?" sheet. */
export function CreateSheet({ agency }: { agency: boolean }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const guest = useGuest();
  // Outside the bar, so the bar's link and label styles do not reach into the sheet.
  const [home, setHome] = useState<Element | null>(null);
  useEffect(() => setHome(document.querySelector(".shell") ?? document.body), []);
  const close = () => sheet.current?.close();
  const actions = agency ? agencyActions : guest ? guestActions : creator;
  return (<>
    <button type="button" className="sheet-plus" aria-label="What do you want to do?" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}><Icon name="plus" /></button>
    {home && createPortal(<dialog ref={sheet} className="action-sheet" aria-labelledby="action-sheet-title" onClick={(e) => { if (e.target === sheet.current) close(); }}>
      <div>
        <h2 id="action-sheet-title">What do you want to do?</h2>
        <ul>{actions.map(([href, label, hint]) => <li key={href}><Link href={href} onClick={close}><b>{label}</b><span>{hint}</span></Link></li>)}</ul>
        {/* Members on the creator side have this in the account menu. */}
        {(agency || guest) && <div style={{ marginBottom: 12 }}><ThemeChoice /></div>}
        <button type="button" className="btn btn-outline" onClick={close}>Cancel</button>
      </div>
    </dialog>, home)}
  </>);
}
