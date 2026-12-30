"use client";
import { use } from "react";
import { CreatorView } from "../../../../creator-view";

export default function Creator({ params }: { params: Promise<{ id: string }> }) {
  return <CreatorView id={use(params).id} />;
}
