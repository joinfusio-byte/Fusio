import { appFor } from "./app";
/** The side a new visitor picked before signing in. It travels in the address as ?as=, and is only a starting point. */
export type Role = "creator" | "agency" | "brand";

export const readRole = (): Role | "" => {
  const value = new URLSearchParams(location.search).get("as");
  return value === "creator" || value === "agency" || value === "brand" ? value : "";
};

// Only back to a campaign page, so a link cannot send someone to another site after signing in.
export const afterSignIn = () => {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  if (/^\/campaigns\/[a-z0-9-]+$/i.test(next)) return next;
  // In the admin and agency apps, signing in stays in that app.
  const app = appFor(location.host);
  if (next === "/admin" || app === "admin") return "/admin";
  const role = app === "agency" ? "agency" : readRole();
  return role ? `/welcome?as=${role}` : "/welcome";
};
