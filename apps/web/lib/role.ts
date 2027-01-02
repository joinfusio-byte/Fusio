import { appFor } from "./app";
/** The side a new visitor picked before signing in. It travels in the address as ?as=, and is only a starting point. */
export type Role = "creator" | "agency" | "brand";

export const readRole = (): Role | "" => {
  const value = new URLSearchParams(location.search).get("as");
  return value === "creator" || value === "agency" || value === "brand" ? value : "";
};

const INVITE = "fusio-pr-invite";
/** Remembers an agency PR invite while the person signs in. An empty value forgets it.
 *  This is the legacy agency-invite flow, not the approved PR role (PR mode). */
export const keepInvite = (token: string) => {
  if (/^[A-Za-z0-9_-]{20,100}$/.test(token)) sessionStorage.setItem(INVITE, token);
  else sessionStorage.removeItem(INVITE);
};

// Only back to a campaign page, so a link cannot send someone to another site after signing in.
export const afterSignIn = () => {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  if (/^\/campaigns\/[a-z0-9-]+$/i.test(next)) return next;
  // In the admin and agency apps, signing in stays in that app.
  const app = appFor(location.host);
  if (next === "/admin" || app === "admin" || /^\/admin(\/|$)/.test(location.pathname)) return "/admin";
  // Used once, so a later sign-in is not sent back to an old invite.
  const invite = sessionStorage.getItem(INVITE);
  if (invite) {
    sessionStorage.removeItem(INVITE);
    return `/pr/join#${invite}`;
  }
  const role = app === "agency" ? "agency" : readRole();
  return role ? `/welcome?as=${role}` : "/welcome";
};
