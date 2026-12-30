"use client";
import { useParams } from "next/navigation";
import { Sheet } from "../../../../(pr)/pr/sheet";

export default function Page() {
  return <Sheet side="agency" campaignId={useParams<{ campaignId: string }>().campaignId} />;
}
