"use client";
import { useEffect, useState } from "react";
import { currentDevice, pushKey, turnOff, turnOn } from "../../lib/push";

export function PushToggle({ side }: { side: "creator" | "agency" | "admin" }) {
  const [on, setOn] = useState<boolean>();
  const [note, setNote] = useState("");
  useEffect(() => {
    // iPhones offer push only to the app added to the home screen.
    if (pushKey && "PushManager" in window) void currentDevice().then((d) => setOn(!!d));
  }, []);
  if (on === undefined) return null;
  const change = () => { setNote(""); (on ? turnOff(side) : turnOn(side)).then(() => setOn(!on), (e: Error) => setNote(e.message)); };
  return (<>
    <button type="button" className="btn btn-soft" onClick={change}>{on ? "Turn off phone alerts" : "Turn on phone alerts"}</button>
    {note && <p role="alert" className="alert al-err">{note}</p>}
  </>);
}
