import { redirect } from "next/navigation";

/** One admin queue surface: PR requests live in the Overview queues. */
export default function AdminPrRequests() {
  redirect("/admin?tab=pr");
}
