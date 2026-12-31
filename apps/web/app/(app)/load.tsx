"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PageSkeleton } from "./page-skeleton";
import { authFor } from "../../lib/auth";

/** undefined while checking. True only when sign-in is set up and nobody is signed in. */
export function useGuest() {
  const [guest, setGuest] = useState<boolean>();
  useEffect(() => {
    const auth = authFor();
    if (!auth) return setGuest(false);
    void auth.auth.getSession().then(({ data }) => setGuest(!data.session), () => setGuest(false));
  }, []);
  return guest;
}

// Page-specific signed-out gates. The longest matching path wins, so /agency/finance
// never falls back to the generic dashboard gate. Fourth value: role for ?as= (or a full login path).
const sections: [string, string, string, string?][] = [
  ["/agency/new", "Publish a campaign", "Set pay, deliverables and a deadline. You can save drafts straight away; publishing starts once your business is verified.", "agency"],
  ["/agency/applicants", "Applicants", "Compare creators, shortlist and select the ones you want.", "agency"],
  ["/agency/deliverables", "Deliverables", "Review creator content, approve it and mark payments.", "agency"],
  ["/agency/campaigns", "Your campaigns", "See every campaign you run, who applied and what is waiting.", "agency"],
  ["/agency/creators", "Creator profile", "See a creator's niche, area, reach and finished work.", "agency"],
  ["/agency/community", "Circles", "Message the creators on your campaigns, room by room.", "agency"],
  ["/agency/pr", "Invited PR sheet", "Review the creators your invited PR suggests for this campaign.", "agency"],
  ["/agency/finance", "Finance", "Agency invoices, profit and money due in and out.", "agency"],
  ["/agency/growth", "Growth", "Brand investment, posts and cost per post.", "brand"],
  ["/agency/me", "Your business profile", "Your logo, proof and details creators see before they apply.", "agency"],
  ["/agency/team", "Team", "Invite your team and choose who can publish.", "agency"],
  ["/agency/notifications", "Notifications", "Applicants, content and payments that need your answer.", "agency"],
  ["/agency/settings", "Settings", "Your account, notifications and privacy.", "agency"],
  ["/agency", "Business dashboard", "Manage your campaigns and applicants. Brands and agencies both start here.", "agency"],
  ["/brand", "For brands", "Post a campaign for your own business and hire local creators.", "brand"],
  ["/admin/pr-requests", "PR requests", "Approve creators who asked for the PR role.", "/admin/login?next=/admin"],
  ["/admin/lists", "Admin lists", "Users, agencies and campaigns, in one place.", "/admin/login?next=/admin"],
  ["/admin/options", "Admin options", "Cities, categories, circles and connection setup.", "/admin/login?next=/admin"],
  ["/admin", "Admin overview", "Approvals, reports and the numbers behind Fusio.", "/admin/login?next=/admin"],
  ["/pr-mode/request", "Request PR role", "PR is an extra hat for approved creators, in the same login."],
  ["/pr-mode", "PR mode", "Shortlists, Circle-only campaigns and commission for approved PRs."],
  ["/consents", "PR consent requests", "Approve or decline sharing your payment details with a brand or agency."],
  ["/pr/join", "Agency invite", "Open the invite link an agency or brand sent you to join their shortlist sheet."],
  ["/pr", "Agency-invited sheets", "Build the creator shortlist an agency invited you to."],
  ["/communities", "Campaign rooms", "Talk with the agency and other creators on campaigns you join."],
  ["/circles", "Circles", "Join a circle for your city or interest. No campaign needed."],
  ["/my-campaigns", "My campaigns", "Follow each application from applied to paid."],
  ["/saved", "Saved campaigns", "Keep campaigns to come back to before the deadline."],
  ["/notifications", "Notifications", "See updates on your applications and campaigns."],
  ["/deliverables", "Deliverables", "Submit your work and see what needs changing."],
  ["/discover", "Discover campaigns", "Paid and barter campaigns from verified publishers. Browse freely; log in to apply."],
  ["/home", "Find your next collab", "Creator campaigns in your city, with pay and deadlines shown upfront."],
  ["/campaigns", "Campaign details", "See the pay, work and deadline, then log in to apply."],
  ["/profile/preview", "Profile preview", "See your profile as verified agencies see it."],
  ["/profile/passport", "Work Passport", "See your finished work, stamp by stamp."],
  ["/profile/kit", "Media kit", "Share a page about your work with brands."],
  ["/profile/invoices", "Invoices", "Make an invoice for a brand."],
  ["/profile", "Profile", "Set up your niche, area and follower count, then apply to campaigns."],
  ["/settings", "Settings", "Your account, notifications and privacy."],
  ["/onboarding", "Set up your profile", "A few details, then you can apply to campaigns."],
  ["/welcome", "Welcome to Fusio", "Pick your side and get started."],
];

export function Pending({ error, retry, noTitle }: { error?: string; retry: () => void; noTitle?: boolean }) {
  const guest = useGuest();
  const path = usePathname();
  if (!error || guest === undefined) return <PageSkeleton noTitle={noTitle} />;
  if (guest) {
    const [, title, text, as] = [...sections].sort((a, b) => b[0].length - a[0].length).find(([p]) => path === p || path.startsWith(`${p}/`)) ?? [path, "Log in to continue", "This part of Fusio is for signed-in members."];
    const adminGate = as?.startsWith("/");
    const query = as && !adminGate ? `?as=${as}` : "";
    return (<section className="card col gate">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link className="btn btn-primary" href={adminGate ? as! : `/login${query}`}>Log in</Link>
      {!adminGate && <Link className="btn btn-soft" href={`/signup${query}`}>Create account</Link>}
      <Link className="btn btn-ghost" href="/home">Browse campaigns</Link>
    </section>);
  }
  return <div className="col"><h1>Something went wrong</h1><div className="alert al-err" role="alert"><div><b>Could not load</b>{error}</div></div><button type="button" className="btn btn-primary" onClick={retry}>Try again</button></div>;
}
