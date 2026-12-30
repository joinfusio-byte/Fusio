import { PageSkeleton } from "./(app)/page-skeleton";
import "./(app)/kit.css";

export default function Loading() {
  return <div style={{ padding: 16 }}><PageSkeleton /></div>;
}
