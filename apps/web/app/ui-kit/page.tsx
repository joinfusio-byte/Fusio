import { notFound } from "next/navigation";
import { More } from "./more";
import "../(app)/kit.css";
import { AppShell, Badge, Button, Card, Field } from "@fusio/ui";

export default function UiKit() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <AppShell active="Home"><main className="mx-auto grid max-w-5xl gap-4 p-4 md:grid-cols-2">
      <h1 className="text-3xl font-extrabold md:col-span-2">UI kit (partial)</h1>
      <Card><h2 className="font-bold">Buttons</h2><Button>Apply</Button><Button variant="accent">Featured</Button><Button variant="outline">View</Button><Button variant="destructive">Remove</Button><Button loading>Save</Button><Button disabled>Closed</Button></Card>
      <Card><h2 className="font-bold">Badges</h2><div className="flex flex-wrap items-start gap-2"><Badge tone="success">Paid</Badge><Badge tone="warning">Barter</Badge><Badge tone="danger">Overdue</Badge><Badge tone="brand">Verified</Badge></div></Card>
      <Card><h2 className="font-bold">Fields</h2><Field id="quote" label="Your quote (₹)" inputMode="numeric" /><Field id="phone" label="Mobile number" defaultValue="98765" error="Enter a 10-digit number." /></Card>
      <Card><Badge tone="success">₹3,000–₹5,000 · Paid</Badge><h2 className="font-bold">New Restaurant Launch</h2><p className="text-text-muted">Sample data · Coimbatore · 1 Reel + 2 Stories</p><Button>View campaign</Button></Card>
      <More />
    </main></AppShell>
  );
}
