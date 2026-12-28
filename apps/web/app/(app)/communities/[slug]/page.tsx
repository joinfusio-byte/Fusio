import { notFound } from "next/navigation";
import { campaigns } from "../../../data";
import { Room } from "./room";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = campaigns.find((x) => x.slug === slug);
  if (!c) notFound();
  return <Room key={slug} c={c} />;
}
