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

const sections: [string, string, string, string?][] = [
  ["/communities", "Communities", "Talk with the agency and other creators on campaigns you join."],
  ["/my-campaigns", "My campaigns", "Follow each application from applied to paid."],
  ["/saved", "Saved campaigns", "Keep campaigns to come back to before the deadline."],
  ["/notifications", "Notifications", "See updates on your applications and campaigns."],
  ["/deliverables", "Deliverables", "Submit your work and see what needs changing."],
  ["/profile/preview", "Profile preview", "See your profile as verified agencies see it."],
  ["/profile/passport", "Work Passport", "See your finished work, stamp by stamp."],
  ["/profile/kit", "Media kit", "Share a page about your work with brands."],
  ["/profile/invoices", "Invoices", "Make an invoice for a brand."],
  ["/profile", "Profile", "Set up your niche, area and follower count, then apply to campaigns."],
  ["/agency/new", "Publish a campaign", "Set pay, deliverables and a deadline. Publishing starts once you are verified.", "agency"],
  ["/agency/applicants", "Applicants", "Compare creators, shortlist and select.", "agency"],
  ["/agency/community", "Campaign community", "Message the creators on your campaigns.", "agency"],
  ["/agency/pr", "PR shortlist", "Review the creators your PR suggests.", "agency"],
  ["/pr", "PR shortlist", "Build the creator shortlist you were invited to."],
  ["/agency/finance", "Finance", "Agency invoices, profit and money due.", "agency"],
  ["/agency/growth", "Growth", "Brand investment, posts and cost per post.", "agency"],
  ["/settings", "Settings", "Your account, notifications and privacy."],
  ["/agency", "Business dashboard", "Manage your campaigns and applicants.", "agency"],
];

export function Pending({ error, retry, noTitle }: { error?: string; retry: () => void; noTitle?: boolean }) {
  const guest = useGuest();
  const path = usePathname();
  if (!error || guest === undefined) return <PageSkeleton noTitle={noTitle} />;
  if (guest) {
    const [, title, text, as] = sections.find(([p]) => path.startsWith(p)) ?? [path, "Log in to continue", "This part of Fusio is for signed-in members."];
    const query = as ? `?as=${as}` : "";
    return (<section className="card col gate">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link className="btn btn-primary" href={`/login${query}`}>Log in</Link>
      <Link className="btn btn-soft" href={`/signup${query}`}>Create account</Link>
      <Link className="btn btn-ghost" href="/home">Browse campaigns</Link>
    </section>);
  }
  return <div className="col"><h1>Something went wrong</h1><div className="alert al-err" role="alert"><div><b>Could not load</b>{error}</div></div><button type="button" className="btn btn-primary" onClick={retry}>Try again</button></div>;
}
