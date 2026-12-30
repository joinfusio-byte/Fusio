import { PageSkeleton } from "./(app)/page-skeleton";
import "@fusio/ui/components.css";
import "@fusio/ui/feedback.css";

export default function Loading() {
  return <div style={{ padding: 16 }}><PageSkeleton /></div>;
}
