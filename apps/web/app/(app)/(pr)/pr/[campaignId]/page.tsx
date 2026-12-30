"use client";
import { useParams } from "next/navigation";
import { Sheet } from "../sheet";

export default function Page() {
  return <Sheet side="creator" campaignId={useParams<{ campaignId: string }>().campaignId} />;
}
