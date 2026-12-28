"use client";
import { useState } from "react";
import { Alert, Card, Checkbox, ConfirmDialog, EmptyState, OtpInput, Radio, Select, Skeleton, StatusTracker, Switch, Textarea } from "@fusio/ui";

export function More() {
  const [done, setDone] = useState(false);
  return <>
    <Card><h2 className="font-bold">Inputs</h2><Select label="City" options={["Coimbatore"]} /><Textarea label="Message to agency" /><OtpInput /></Card>
    <Card><h2 className="font-bold">Choices</h2><Checkbox label="I accept the brief" /><Radio name="community" label="Join community" defaultChecked /><Radio name="community" label="Not now" /><Switch label="Email updates" /></Card>
    <Card><h2 className="font-bold">Status</h2><StatusTracker current="Selected" /></Card>
    <Card><h2 className="font-bold">Feedback</h2><Alert title="Contact details stay private">Your phone number is shared only after selection.</Alert><EmptyState title="No campaigns found"><p>Try removing a filter.</p></EmptyState><Skeleton />
      <ConfirmDialog trigger="Withdraw application" title="Withdraw?" onConfirm={() => setDone(true)}>This is a showcase; nothing is saved.</ConfirmDialog>{done && <p role="status">Confirmed (demo)</p>}</Card>
  </>;
}
