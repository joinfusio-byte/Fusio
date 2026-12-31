import { redirect } from "next/navigation";

/** PR mode opens on shortlists. */
export default function PrModeHome() {
  redirect("/pr-mode/shortlists");
}
